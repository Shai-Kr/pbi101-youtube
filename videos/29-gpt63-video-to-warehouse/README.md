# GPT-6.3 + Power BI: a video in, a live report out

Video: https://youtu.be/cSaRh_i1PDA

ChatGPT (GPT-6.3 Astra) is connected to a **Microsoft Fabric Data Warehouse** with MCP. It gets a 10-second video of store
shelves, counts the products, saves the count in the Warehouse, and a **Power BI** report updates by itself.

| File | What it is |
|---|---|
| [`sql/01_tables.sql`](sql/01_tables.sql), [`sql/02_load.sql`](sql/02_load.sql), [`sql/03_view.sql`](sql/03_view.sql) | Schema `stock`: the product list (with the "what it looks like" column), the expected stock, the empty table for the counts, and the view that compares them |
| [`prompts.md`](prompts.md) | Every message I typed in ChatGPT, word for word |
| [`connect_chatgpt.md`](connect_chatgpt.md) | The connection, step by step: the address, the Entra app registration, the permissions, the two keys |
| [`report/`](report) | The whole Power BI report and its semantic model as a PBIP project (DirectQuery, badges drawn by DAX, automatic page refresh with change detection) |

## The idea
```
video  ->  ChatGPT (GPT-6.3)  --MCP, SQL-->  Fabric Warehouse  <--DirectQuery--  Power BI
            watches and counts               stock.shelf_counts                  what is missing
```

## What you need
1. ChatGPT on a plan that has GPT-6.3 (Plus, Pro, Business, Enterprise), desktop app or web.
2. A Fabric capacity with a Warehouse. The Warehouse MCP server is in **preview**.
3. The right to register an app in Microsoft Entra, or an admin who does it.
4. A video. I used a free clip by RDNE Stock project on Pexels:
   https://www.pexels.com/video/beauty-products-on-shelves-7754395/ . The product list in `sql/02_load.sql` is written for it.

## Steps
1. Run the three SQL files in your Warehouse, in order.
2. Connect ChatGPT: [`connect_chatgpt.md`](connect_chatgpt.md).
3. Ask the first question of [`prompts.md`](prompts.md). If it lists three tables and a view, the connection works.
4. New chat, attach the video, send the blind-count prompt, **check the table yourself**, then send the "save" prompt.
5. The report: in `report/Shelf Check Model.SemanticModel/definition/tables/Shelf status.tmdl` replace
   `YOUR-WAREHOUSE-SQL-ENDPOINT` and `YOUR-WAREHOUSE-NAME` (Warehouse settings -> SQL endpoint), then put both folders in a
   workspace (Git integration, or the Fabric REST API, which is how I created mine).

## How the report updates by itself
- **DirectQuery**: the model keeps no data, every visual asks the Warehouse.
- **Change detection**: the measure `Last change` is checked every 5 seconds; when it changes, the whole page asks again. In
  Power BI Desktop this is Page -> Format -> Page refresh -> Change detection. Your capacity admin sets the shortest time allowed.
- **The badges** are one measure that returns an SVG picture (`Shelf picture`, data category Image URL).
- The shelf itself is one background picture, cut from the video. For your own store you would replace the picture.

## Honest notes
- The same video can give a different count. In the recorded run 23 of 24 products were right the first time; the miss was
  marked "High" confidence. Keep a person in the middle.
- ChatGPT saved without asking again. The check lives in the prompt ("Do not save anything yet"). Start on a test Warehouse.
- It counts only what the camera sees.
- The two permissions are wide: they cover every Fabric item the signed-in account can reach.
- The expected stock and the prices are invented. The brands in the clip have nothing to do with this demo.
