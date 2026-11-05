# Builds shopify/products-import.csv from data/products.json, in Shopify's product CSV format.
# Colour and Size become variant options; photos use their public Burst URLs (Shopify downloads
# them on import), and each colour variant gets its first photo.
# Run from the project root:  python shopify/make-import-csv.py
import csv
import json
from pathlib import Path

root = Path(__file__).resolve().parent.parent
products = json.loads((root / "data/products.json").read_text(encoding="utf8"))

# public/products/photos/CREDITS.txt maps each local photo to its Burst page.
burst = {}
for line in (root / "public/products/photos/CREDITS.txt").read_text(encoding="utf8").splitlines():
    if line.endswith(".webp") or ": https://" not in line:
        continue
    fname, page = line.split(": ", 1)
    burst[f"/products/photos/{fname}"] = "https://burst.shopifycdn.com/photos/" + page.rsplit("/", 1)[1] + ".jpg?width=1600"

TYPES = {"tshirts": "T-shirts", "shirts": "Shirts", "sweatshirts": "Sweatshirts", "jackets": "Jackets", "pants": "Pants", "accessories": "Accessories"}
COLUMNS = [
    "Handle", "Title", "Body (HTML)", "Vendor", "Type", "Tags", "Published",
    "Option1 Name", "Option1 Value", "Option2 Name", "Option2 Value",
    "Variant Grams", "Variant Inventory Tracker", "Variant Inventory Qty", "Variant Inventory Policy",
    "Variant Fulfillment Service", "Variant Price", "Variant Requires Shipping", "Variant Taxable",
    "Image Src", "Image Position", "Image Alt Text", "Variant Image", "Status",
]

rows = []
for p in products:
    stock = 20 if p["available"] else 0
    first_photo = {c["hex"]: next((burst[i["src"]] for i in p["images"] if i.get("color") == c["hex"]), "") for c in p["colors"]}
    variants = [(c, s) for c in p["colors"] for s in p["sizes"]]
    images = [(burst[i["src"]], i["alt"]["en"]) for i in p["images"]]
    for n in range(max(len(variants), len(images))):
        row = dict.fromkeys(COLUMNS, "")
        row["Handle"] = p["handle"]
        if n == 0:
            row.update({
                "Title": p["title"]["en"], "Body (HTML)": f"<p>{p['description']['en']}</p>", "Vendor": "Idea",
                "Type": TYPES[p["type"]], "Tags": p["type"], "Published": "TRUE",
                "Option1 Name": "Color", "Option2 Name": "Size", "Status": "active",
            })
        if n < len(variants):
            colour, size = variants[n]
            row.update({
                "Option1 Value": colour["name"]["en"], "Option2 Value": size,
                "Variant Grams": "500", "Variant Inventory Tracker": "shopify", "Variant Inventory Qty": str(stock),
                "Variant Inventory Policy": "deny", "Variant Fulfillment Service": "manual",
                "Variant Price": f"{p['price']:.2f}", "Variant Requires Shipping": "TRUE", "Variant Taxable": "TRUE",
                "Variant Image": first_photo[colour["hex"]],
            })
        if n < len(images):
            row["Image Src"], row["Image Alt Text"] = images[n]
            row["Image Position"] = str(n + 1)
        rows.append(row)

out = root / "shopify/products-import.csv"
with out.open("w", newline="", encoding="utf8") as f:
    writer = csv.DictWriter(f, fieldnames=COLUMNS)
    writer.writeheader()
    writer.writerows(rows)
print(f"{out.name}: {len(products)} products, {len(rows)} rows")
