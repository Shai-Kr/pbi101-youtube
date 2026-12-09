# Paste this into a cell of a Fabric notebook whose default lakehouse is the one that holds the CSV files.
# Before running: upload customers.csv, products.csv, orders.csv and shipments.csv to Files/aurora in that lakehouse.
# It writes four managed Delta tables. Column names have no spaces and amounts are doubles on purpose:
# an ontology binds integer, boolean, datetime, double and string columns.
for t in ["customers", "products", "orders", "shipments"]:
    df = (spark.read.option("header", True).option("inferSchema", True)
          .option("timestampFormat", "yyyy-MM-dd HH:mm:ss").csv(f"Files/aurora/{t}.csv"))
    df.write.mode("overwrite").format("delta").saveAsTable(t)
    print(t, df.count())
