"""The numbers Claude Duet's dashboard should show, straight from the sales file (standard library only).

  python check_dashboard.py data/aurora_sales.csv

Prints Jan-Nov 2026 against Jan-Nov 2025, by region and by product, twice: with every row, and with exact copies counted
once (what Duet did: the file has no order number, so two orders can look identical).
"""
import collections
import csv
import sys


def report(rows, title):
    def ytd(year):
        return [r for r in rows if r["Order Date"][:4] == year and r["Order Date"][5:7] <= "11"]

    a, b = ytd("2026"), ytd("2025")
    sa, sb = sum(r["Sales"] for r in a), sum(r["Sales"] for r in b)
    print(f"== {title}: {len(rows)} rows")
    print(f"Jan-Nov 2026: {sa:,.0f} ({len(a)} orders)  vs  Jan-Nov 2025: {sb:,.0f} ({len(b)} orders)  {100 * (sa / sb - 1):+.1f}%")
    for key in ("Region", "Product"):
        ca, cb = collections.Counter(), collections.Counter()
        for r in a:
            ca[r[key]] += r["Sales"]
        for r in b:
            cb[r[key]] += r["Sales"]
        print(key)
        for k, v in ca.most_common(10):
            print(f"   {k:22s} {v / 1e6:6.2f}M  {100 * (v / cb[k] - 1):+.1f}%")


rows = list(csv.DictReader(open(sys.argv[1], encoding="utf-8")))
for r in rows:
    r["Sales"] = float(r["Sales"])
report(rows, "every row")
seen, unique = set(), []
for r in rows:
    k = tuple(r.values())
    if k not in seen:
        seen.add(k)
        unique.append(r)
report(unique, f"exact copies counted once ({len(rows) - len(unique)} removed)")
