# Naarm Adventure

A mobile-first web app that picks a random Melbourne suburb for a spontaneous day out. Choose your trip length, tap the button, and get a suburb with parks, places, and public transport directions.

![Naarm Adventure demo](./demo.gif)

**Live:** [naarm-adventure.netlify.app](https://naarm-adventure.netlify.app)

---

## Features

- Random suburb picker with three trip-length filters: Any, Quick (under 45 min), Adventure (45 min+)
- Each result shows parks, cafes, and local places with Google Maps links
- Real travel time and transport mode from Melbourne CBD (tram, train, bus, ferry)
- One-tap directions to the suburb via Google Maps transit
- Warm sand palette design built for cozy, unhurried exploration

## How it works

A one-time Python curation script (`curation/curate.py`) calls the Google Places and Directions APIs to build `suburbs.json` with real data: geocoordinates, transit times, transport modes, nearby parks, and local places with photos. The static site reads that file at runtime and does everything client-side.

No backend, no build step. Just HTML, CSS, and vanilla JS deployed to Netlify.

## Stack

- Python 3 + Google Maps APIs (data curation, run once)
- Vanilla HTML / CSS / JS (no framework)
- Netlify (hosting)

## Local development

```bash
python3 -m http.server 7432
# open http://localhost:7432
```

## Data curation

```bash
cd curation
cp .env.example .env        # add your Google API key
pip install -r requirements.txt
python3 curate.py
python3 validate.py
```
