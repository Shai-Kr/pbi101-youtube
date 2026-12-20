# The prompts of the video

## First question (a test of the connection)
```
Use only this connection. Which tables do I have in the stock schema, and what is each one for?
```

## 1. The blind count (new chat, the video attached)
```
Use only this connection. This is a blind stock count:
1. Read the product list from stock.products. Do not open stock.expected_stock yet.
2. Watch the whole video. For every product on the list, count the units you can see. Count each unit once, even if it shows up in many frames. Do not guess hidden units.
3. Show me a table: product code, product name, counted units, the second where it is clearest, and your confidence.
Do not save anything yet. I want to check it first.
```
Why blind: if the model knows that the system expects 12, it may "see" 12.

## 2. A correction (only if you find a mistake)
```
Almost. Look at S3-6, the swirl shampoo on shelf 3, again. I think I see more caps behind the front row. Recount only that one.
```

## 3. Save it, then tell me what is missing
```
Now it looks right. Save it:
1. Insert all 24 rows into stock.shelf_counts, with one count_id and the current UTC time.
2. Then read stock.shelf_status and tell me what is missing, most valuable first. Keep it short.
```
