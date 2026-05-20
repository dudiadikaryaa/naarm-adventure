import os
import json
import re
import time
import requests
from io import BytesIO
from PIL import Image
from dotenv import load_dotenv

load_dotenv()
API_KEY = os.getenv("GOOGLE_API_KEY")
if not API_KEY:
    raise ValueError("GOOGLE_API_KEY not set — add it to curation/.env")
FLINDERS_ST = "-37.8183,144.9671"
IMAGES_DIR = os.path.join(os.path.dirname(__file__), "..", "images")
OUTPUT_JSON = os.path.join(os.path.dirname(__file__), "..", "suburbs.json")


def slugify(name):
    return re.sub(r"[^a-z0-9]+", "-", name.lower()).strip("-")


def geocode(suburb_name):
    r = requests.get(
        "https://maps.googleapis.com/maps/api/geocode/json",
        params={"address": f"{suburb_name}, Victoria, Australia", "key": API_KEY},
        timeout=10,
    )
    r.raise_for_status()
    results = r.json().get("results", [])
    if not results:
        return None, None
    loc = results[0]["geometry"]["location"]
    return loc["lat"], loc["lng"]


def get_transit_info(lat, lng):
    r = requests.get(
        "https://maps.googleapis.com/maps/api/directions/json",
        params={
            "origin": FLINDERS_ST,
            "destination": f"{lat},{lng}",
            "mode": "transit",
            "departure_time": "now",
            "key": API_KEY,
        },
        timeout=10,
    )
    r.raise_for_status()
    data = r.json()
    if not data.get("routes"):
        return None, None, []

    leg = data["routes"][0]["legs"][0]
    duration_min = leg["duration"]["value"] // 60
    pt_time_min = max(0, duration_min - 5)
    pt_time_max = duration_min + 10

    transport = set()
    for step in leg["steps"]:
        if step["travel_mode"] == "TRANSIT":
            vtype = (
                step.get("transit_details", {})
                .get("line", {})
                .get("vehicle", {})
                .get("type")
            )
            if not vtype:
                continue
            if vtype in ("TRAM", "STREETCAR"):
                transport.add("tram")
            elif vtype in ("HEAVY_RAIL", "COMMUTER_TRAIN", "RAIL", "SUBWAY"):
                transport.add("train")
            elif vtype in ("BUS", "INTERCITY_BUS"):
                transport.add("bus")

    return pt_time_min, pt_time_max, sorted(transport)


def nearby_search(lat, lng, place_type, radius=2000):
    r = requests.get(
        "https://maps.googleapis.com/maps/api/place/nearbysearch/json",
        params={
            "location": f"{lat},{lng}",
            "radius": radius,
            "type": place_type,
            "key": API_KEY,
        },
        timeout=10,
    )
    r.raise_for_status()
    return r.json().get("results", [])


def download_photo(photo_reference):
    r = requests.get(
        "https://maps.googleapis.com/maps/api/place/photo",
        params={"maxwidth": 800, "photo_reference": photo_reference, "key": API_KEY},
        allow_redirects=True,
        timeout=15,
    )
    r.raise_for_status()
    return r.content


def save_webp(image_bytes, dest_path):
    img = Image.open(BytesIO(image_bytes)).convert("RGB")
    w, h = img.size
    if w == 0:
        raise ValueError(f"Image has zero width, cannot resize: {dest_path}")
    new_h = max(1, int(h * 600 / w))
    img = img.resize((600, new_h), Image.LANCZOS)
    img.save(dest_path, "WEBP", quality=80)


def get_parks(lat, lng):
    results = nearby_search(lat, lng, "park")
    parks = []
    for r in results[:3]:
        parks.append({
            "name": r["name"],
            "photo_ref": (r.get("photos") or [{}])[0].get("photo_reference"),
        })
    return parks


def get_places(lat, lng):
    seen = set()
    candidates = []

    for ptype, label in [
        ("cafe", "cafe"),
        ("restaurant", "food"),
        ("tourist_attraction", "iconic"),
    ]:
        for r in nearby_search(lat, lng, ptype):
            if r["name"] in seen:
                continue
            if r.get("rating", 0) < 3.8:
                continue
            candidates.append({
                "name": r["name"],
                "type": label,
                "rating": r.get("rating", 0),
                "photo_ref": (r.get("photos") or [{}])[0].get("photo_reference"),
            })
            seen.add(r["name"])
        time.sleep(0.2)

    candidates.sort(key=lambda x: x["rating"], reverse=True)
    return candidates[:4]
