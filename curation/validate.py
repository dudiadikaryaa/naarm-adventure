import json
import os
import sys

OUTPUT_JSON = os.path.join(os.path.dirname(__file__), "..", "suburbs.json")
IMAGES_DIR = os.path.join(os.path.dirname(__file__), "..", "images")


def validate():
    with open(OUTPUT_JSON) as f:
        suburbs = json.load(f)

    errors = []
    for s in suburbs:
        name = s.get("name", "UNKNOWN")
        if not s.get("transport"):
            errors.append(f"{name}: missing transport")
        if s.get("pt_time_min") is None or s.get("pt_time_max") is None:
            errors.append(f"{name}: missing pt_time_min or pt_time_max")
        if not s.get("parks"):
            errors.append(f"{name}: no parks")
        if not s.get("places"):
            errors.append(f"{name}: no places")
        if s.get("parks") and s["parks"][0].get("image"):
            img = os.path.join(os.path.dirname(__file__), "..", s["parks"][0]["image"])
            if not os.path.exists(img):
                errors.append(f"{name}: park image file missing at {s['parks'][0]['image']}")
        if s.get("places") and s["places"][0].get("image"):
            img = os.path.join(os.path.dirname(__file__), "..", s["places"][0]["image"])
            if not os.path.exists(img):
                errors.append(f"{name}: place image file missing at {s['places'][0]['image']}")

    if errors:
        print(f"VALIDATION FAILED — {len(errors)} error(s):")
        for e in errors:
            print(f"  - {e}")
        sys.exit(1)

    print(f"VALIDATION PASSED — {len(suburbs)} suburbs, all entries valid")


if __name__ == "__main__":
    validate()
