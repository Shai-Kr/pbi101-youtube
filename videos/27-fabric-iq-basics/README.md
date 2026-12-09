# What Is Microsoft Fabric IQ? A Beginner's Guide + Real Demo

Video: coming soon on the PBI101 channel.

**Fabric IQ** is the part of Microsoft Fabric where you write down what your business means, so that AI agents stop
guessing. Its main item is the **ontology** (preview): entity types, properties, relationships and rules, bound to real
data in OneLake. Copilot and agents are the ones that ask; Fabric IQ is what they know.

This folder has everything to repeat the video's example: four small tables of a made-up company (Aurora Outdoor), the
script that generates them, the texts that were typed ([`prompts.txt`](prompts.txt)), and the steps below.

## What you need
- A Fabric capacity (the video uses an F8) and a workspace on it.
- The tenant setting **Users can create Ontology (preview) items** (a Fabric admin turns it on).
- A lakehouse.

## 1. The data
- [`data/`](data) holds `customers.csv` (120 rows), `products.csv` (12), `orders.csv` (7,698) and `shipments.csv` (7,698).
  `python build_data.py data` makes the same files again (fixed seed).
- Upload the four files to `Files/aurora` in your lakehouse, then run the cell in
  [`load_tables_notebook.py`](load_tables_notebook.py) in a Fabric notebook. You get four tables.
- The story inside the data: ten customers bought for more than 500,000 dollars, and one carrier, NorthStar Freight, was
  late on about a quarter of its November 2026 deliveries.

## 2. The ontology, click by click
1. In the workspace: **New item**, type `ontology` in the filter, choose **Ontology (preview)**, give it a name, **Create**.
2. **Add entity type**, name it `Customer`, **Add**.
3. On the Customer box: the three dots, **Bind data**, **OneLake catalog**. Type the name of your lakehouse in the filter,
   open it, open the schema `dbo`, choose `customers`, **Select**.
4. **Properties** (on the left): one property is suggested for every column. **Create**.
5. On the entity type's page: **Define entity type key**, tick `CustomerId`, **Save**. The **Instances** tab shows the
   real customers.
6. Back on **Home**: **Ontology agent**, switch to **Act**, and paste prompt 1 from `prompts.txt`. In the video it added
   Order, Product and Shipment with their keys, and the three relationships, in 2 minutes.
7. Ask the Ontology agent the question (prompt 2). In the video the answer was that VIP is not one of the customer
   segments, so the data does not establish any VIP customers.
8. In the Explorer: **Overview**, **Rules**, **Create rule**. Name and definition from prompt 3. Under *Linked ontology
   elements*: **Add**, tick Customer and Order, **Save**, then **Create**.
9. Reload the page (a new chat), open the **Ontology agent** again and ask the same question. In the video: seven VIP
   customers with their late carriers, in 43 seconds.
10. Optional: create a **Data agent**, choose the card **Add an ontology**, pick your ontology, and ask the same question.

## What happened in the video (2026-12-08)
| Step | What |
|---|---|
| The Ontology agent builds | three entity types (all columns bound, keys set) and three relationships in 2 minutes |
| The question, before the rule | "VIP is not one of them ... the data does not establish any VIP customers" (67 seconds) |
| The question, after the rule, in the same chat (rehearsal) | the answer did not change: the open chat kept the ontology it had loaded |
| The question, after the rule, in a new chat | seven VIP customers and their carriers (43 seconds). It matches the tables exactly: Blue Heron Adventure Shop, Clear Lake Outfitters, Driftwood Trading Co, Glacier Trading Co, Green Valley Outdoor Store, Lone Pine Sports, Windy Ridge Supply; NorthStar Freight appears for every one of them |
| A Fabric data agent with the ontology | "No VIP customers" (about 30 seconds). Its query filtered on the Segment column: it used the entity types and the relationships, but not the rule |

## Good to know
- A rule is knowledge for agents, written in plain English. Fabric does not run it on your data.
- The ontology is a preview: screens and behaviour can change. Test your own questions before you trust a tool with them.
- After loading new tables into a lakehouse, give its SQL analytics endpoint a moment to pick them up. Before that, the
  Ontology agent answered that it could not use the lakehouse.
- A semantic model is built for reports; an ontology is built for agents and for questions that cross subjects. They work
  together.
- The company, the customers and the carriers are made up.

MIT license, like the rest of this repository.
