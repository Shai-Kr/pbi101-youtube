"""Aurora Outdoor data for the Fabric IQ video: four small tables for a lakehouse (stdlib, fixed seed).

  python build_data.py [out_dir]

Writes customers.csv, products.csv, orders.csv, shipments.csv and truth.json (the answers the video may say).
Column names have no spaces or special characters (Delta column mapping would break the ontology's views),
amounts are doubles (Decimal comes back empty in ontology graph queries), dates are full timestamps.

The story planted in the data:
  * a handful of customers are far bigger than the rest (the "VIP customers" of the business rule);
  * one carrier, NorthStar Freight, was often late in Europe in November 2026.
So "which VIP customers had a late shipment in November 2026" needs customer -> order -> shipment.
"""
from __future__ import annotations

import csv
import json
import random
import sys
from datetime import datetime, timedelta
from pathlib import Path

SEED = 2711
START = datetime(2025, 1, 1)
END = datetime(2026, 11, 30)
VIP_THRESHOLD = 500_000.0          # "A VIP customer has total sales above 500,000 dollars"

PRODUCTS = [
    (1, "Summit 2P Tent", "Camping", 349.0), (2, "Basecamp 6P Tent", "Camping", 699.0),
    (3, "Arctic Sleeping Bag", "Camping", 229.0), (4, "Trailhead 45L Pack", "Hiking", 189.0),
    (5, "Ridge Trekking Poles", "Hiking", 89.0), (6, "Alpine Hiking Boots", "Hiking", 219.0),
    (7, "Storm Shell Jacket", "Apparel", 259.0), (8, "Thermal Base Layer", "Apparel", 79.0),
    (9, "Summit Fleece", "Apparel", 129.0), (10, "Glacier Water Bottle", "Accessories", 35.0),
    (11, "Headlamp Pro", "Accessories", 59.0), (12, "Trail First-Aid Kit", "Accessories", 45.0),
]

PLACES = {
    "North America": [("Canada", "Toronto"), ("Canada", "Vancouver"), ("Canada", "Calgary"), ("United States", "Denver"),
                      ("United States", "Seattle"), ("United States", "Boston"), ("United States", "Portland")],
    "Europe": [("Germany", "Munich"), ("France", "Lyon"), ("Spain", "Barcelona"), ("Italy", "Turin"),
               ("Norway", "Oslo"), ("Switzerland", "Zurich"), ("Austria", "Innsbruck")],
    "Asia Pacific": [("Japan", "Sapporo"), ("Australia", "Melbourne"), ("New Zealand", "Queenstown"), ("South Korea", "Seoul")],
    "Latin America": [("Chile", "Santiago"), ("Argentina", "Bariloche"), ("Peru", "Cusco"), ("Mexico", "Monterrey")],
}
REGION_SHARE = {"North America": 0.38, "Europe": 0.32, "Asia Pacific": 0.18, "Latin America": 0.12}
CARRIERS = {
    "North America": ["BlueLine Express", "NorthStar Freight", "Coastal Cargo"],
    "Europe": ["NorthStar Freight", "BlueLine Express", "Coastal Cargo"],
    "Asia Pacific": ["Coastal Cargo", "BlueLine Express"],
    "Latin America": ["Andes Logistics", "Coastal Cargo"],
}
FIRST = ["Maple", "Granite", "Blue Heron", "Cedar", "High Meadow", "Red Fox", "Glacier", "Timberline", "Wild River",
         "North Fork", "Silver Birch", "Eagle Pass", "Stone Bridge", "Open Sky", "Lone Pine", "Frost Peak", "Green Valley",
         "Iron Trail", "Clear Lake", "Sunrise", "Windy Ridge", "Deep Canyon", "Snowline", "Harbor", "Old Mill", "Falcon",
         "Juniper", "Black Bear", "Morning Star", "Driftwood"]
LAST = ["Outfitters", "Sports", "Trading Co", "Gear House", "Adventure Shop", "Supply", "Expeditions", "Outdoor Store"]
SEGMENTS = ["Retail chain", "Independent shop", "Online store", "Outfitter"]


def ts(d: datetime) -> str:
    return d.strftime("%Y-%m-%d %H:%M:%S")


def main(out: Path) -> None:
    rnd = random.Random(SEED)
    out.mkdir(parents=True, exist_ok=True)

    # ---- customers: 120 business customers, a few of them much bigger than the rest
    names: set[str] = set()
    customers = []
    regions = list(REGION_SHARE)
    for i in range(1, 121):
        while True:
            name = f"{rnd.choice(FIRST)} {rnd.choice(LAST)}"
            if name not in names:
                names.add(name)
                break
        region = rnd.choices(regions, [REGION_SHARE[r] for r in regions])[0]
        country, city = rnd.choice(PLACES[region])
        joined = START - timedelta(days=rnd.randint(30, 2200))
        weight = rnd.paretovariate(1.25)                       # long tail: a few big buyers
        customers.append({"CustomerId": 1000 + i, "CustomerName": name, "Segment": rnd.choice(SEGMENTS), "Region": region,
                          "Country": country, "City": city, "JoinedDate": ts(joined), "_w": min(weight, 28.0)})
    # make sure Europe has big buyers (the late-carrier story needs VIP customers there)
    eu = [c for c in customers if c["Region"] == "Europe"]
    for c in rnd.sample(eu, 3):
        c["_w"] = max(c["_w"], rnd.uniform(16, 24))

    # ---- orders: one product per order
    days = (END - START).days + 1
    orders, shipments = [], []
    oid, sid = 500000, 900000
    weights = [c["_w"] for c in customers]
    for d in range(days):
        day = START + timedelta(days=d)
        season = 1.0 + 0.35 * (1 if day.month in (5, 6, 7, 11, 12) else 0)
        growth = 1.0 + 0.25 * d / days
        n = max(1, int(rnd.gauss(9.0 * season * growth, 2.2)))
        for _ in range(n):
            c = rnd.choices(customers, weights)[0]
            pid, pname, cat, price = rnd.choice(PRODUCTS)
            qty = max(1, int(rnd.lognormvariate(2.1, 0.75) * (1.6 if c["_w"] > 8 else 1.0)))
            unit = round(price * rnd.choice([1.0, 1.0, 1.0, 0.95, 0.9]) - 0.01, 2)
            oid += 1
            when = day + timedelta(hours=rnd.randint(8, 18), minutes=rnd.randint(0, 59))
            orders.append({"OrderId": oid, "OrderDate": ts(when), "CustomerId": c["CustomerId"], "ProductId": pid,
                           "Quantity": qty, "UnitPrice": unit, "SalesAmount": round(qty * unit, 2)})
            # ---- one shipment per order
            carrier = rnd.choices(CARRIERS[c["Region"]], [0.5, 0.3, 0.2][:len(CARRIERS[c["Region"]])])[0]
            shipped = when + timedelta(days=rnd.randint(1, 2))
            promised = (shipped + timedelta(days=rnd.choice([4, 5, 6]))).replace(hour=18, minute=0)
            p_late = 0.06
            if carrier == "NorthStar Freight" and c["Region"] == "Europe" and day >= datetime(2026, 11, 1):
                p_late = 0.42                                  # the planted problem
            late = rnd.random() < p_late
            days_late = rnd.randint(1, 6) if late else 0
            delivered = promised + timedelta(days=days_late) if late else promised - timedelta(days=rnd.randint(0, 2), hours=rnd.randint(1, 6))
            sid += 1
            row = {"ShipmentId": sid, "OrderId": oid, "Carrier": carrier, "ShippedDate": ts(shipped), "PromisedDate": ts(promised)}
            if delivered > END + timedelta(days=1):             # still on the road when the data ends
                row.update({"DeliveredDate": "", "DaysLate": 0, "Status": "In transit"})
            else:
                row.update({"DeliveredDate": ts(delivered), "DaysLate": days_late, "Status": "Late" if late else "On time"})
            shipments.append(row)

    def write(name: str, rows: list[dict], cols: list[str]) -> None:
        with (out / name).open("w", newline="", encoding="utf-8") as f:
            w = csv.writer(f)
            w.writerow(cols)
            for r in rows:
                w.writerow([r[c] for c in cols])

    write("customers.csv", customers, ["CustomerId", "CustomerName", "Segment", "Region", "Country", "City", "JoinedDate"])
    write("products.csv", [{"ProductId": p[0], "ProductName": p[1], "Category": p[2], "ListPrice": p[3]} for p in PRODUCTS],
          ["ProductId", "ProductName", "Category", "ListPrice"])
    write("orders.csv", orders, ["OrderId", "OrderDate", "CustomerId", "ProductId", "Quantity", "UnitPrice", "SalesAmount"])
    write("shipments.csv", shipments, ["ShipmentId", "OrderId", "Carrier", "ShippedDate", "PromisedDate", "DeliveredDate", "DaysLate", "Status"])

    # ---- truth: the numbers the video is allowed to say
    by_c: dict[int, float] = {}
    for o in orders:
        by_c[o["CustomerId"]] = by_c.get(o["CustomerId"], 0.0) + o["SalesAmount"]
    cname = {c["CustomerId"]: c for c in customers}
    vip = sorted((cid for cid, v in by_c.items() if v > VIP_THRESHOLD), key=lambda k: -by_c[k])
    o_c = {o["OrderId"]: o["CustomerId"] for o in orders}
    nov = [s for s in shipments if s["Status"] == "Late" and s["PromisedDate"] >= "2026-11-01" and s["PromisedDate"] < "2026-12-01"]
    vip_late: dict[int, dict] = {}
    for s in nov:
        cid = o_c[s["OrderId"]]
        if cid in vip:
            e = vip_late.setdefault(cid, {"late": 0, "carriers": {}})
            e["late"] += 1
            e["carriers"][s["Carrier"]] = e["carriers"].get(s["Carrier"], 0) + 1
    late_by_carrier: dict[str, list[int]] = {}
    for s in shipments:
        if s["PromisedDate"] >= "2026-11-01" and s["PromisedDate"] < "2026-12-01" and s["Status"] != "In transit":
            e = late_by_carrier.setdefault(s["Carrier"], [0, 0])
            e[0] += 1
            e[1] += s["Status"] == "Late"
    truth = {
        "rows": {"customers": len(customers), "products": len(PRODUCTS), "orders": len(orders), "shipments": len(shipments)},
        "total_sales": round(sum(by_c.values()), 2),
        "vip_threshold": VIP_THRESHOLD,
        "vip_customers": [{"id": k, "name": cname[k]["CustomerName"], "region": cname[k]["Region"], "sales": round(by_c[k], 2)} for k in vip],
        "november_2026_late_by_carrier": {k: {"delivered": v[0], "late": v[1], "late_pct": round(100 * v[1] / v[0], 1)} for k, v in sorted(late_by_carrier.items())},
        "vip_with_late_shipment_november_2026": [{"id": k, "name": cname[k]["CustomerName"], "region": cname[k]["Region"], **v}
                                                  for k, v in sorted(vip_late.items(), key=lambda kv: -kv[1]["late"])],
    }
    (out / "truth.json").write_text(json.dumps(truth, indent=1), encoding="utf-8")
    print(json.dumps(truth, indent=1))


if __name__ == "__main__":
    main(Path(sys.argv[1]) if len(sys.argv) > 1 else Path("data"))
