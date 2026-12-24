#!/usr/bin/env python3
"""Writes src/lib/prices.json: the launch price and the later one in each country, and the country of
each time zone. It reads the table of prices of the App Store, a CSV that is not in the repository.

    pip install pycountry
    python3 tools/prices.py prices.csv
"""
import csv
import json
import sys

import pycountry

ZONES = "/usr/share/zoneinfo/"

prices = {}
with open(sys.argv[1], encoding="utf-8-sig") as file:
    for line in csv.DictReader(file, delimiter=";"):
        country = "XK" if line["Código"] == "XKS" else pycountry.countries.get(alpha_3=line["Código"]).alpha_2
        launch, later = (float(line[name].replace(".", "").replace(",", ".")) for name in ("Lanzamiento", "Después"))
        prices[country] = [line["Moneda"], launch, later]

zones = {}
with open(ZONES + "zone.tab") as file:
    for line in file:
        if not line.startswith("#"):
            country, _, zone = line.split()[:3]
            zones[zone] = country
# The old names of a zone, which some browsers still give.
with open(ZONES + "tzdata.zi") as file:
    for line in file:
        if line.startswith("L "):
            _, zone, old = line.split()
            if zone in zones and "/" in old:
                zones.setdefault(old, zones[zone])

zones = {zone: country for zone, country in sorted(zones.items()) if country in prices}
with open("src/lib/prices.json", "w") as file:
    json.dump({"prices": dict(sorted(prices.items())), "zones": zones}, file, separators=(",", ":"))
    file.write("\n")
print(len(prices), "countries,", len(zones), "time zones")
