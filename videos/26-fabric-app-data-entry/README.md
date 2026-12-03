# Fabric Apps: Save Data from Your App, with Permissions

Video: coming soon on the PBI101 channel.

A report shows numbers. An app can also **save** what a person types: a target, a comment, an approval.
In this video a small Fabric app (Aurora Pulse, built in [my Fabric Apps guide](https://youtu.be/wNoeba0Glvs)) gets:

- its own **SQL database** in Fabric,
- a table of revenue targets per region,
- one **rule, enforced by the data service**: everyone who is signed in sees every target, and only the person who set a
  target can change or delete it,
- a card on the page to type a target and save it.

| File | What it is |
|---|---|
| [`prompts.txt`](prompts.txt) | The two messages I sent to the coding agent |
| [`app/packages/data/src/RevenueTarget.ts`](app/packages/data/src/RevenueTarget.ts) | **The table and the rule**, as the agent wrote them. The four `@authenticated` blocks are the whole security model |
| [`app/packages/data/src/index.ts`](app/packages/data/src/index.ts), [`app/packages/shared/src/index.ts`](app/packages/shared/src/index.ts) | Where the table is registered, and its shape for the page |
| [`app/packages/frontend/src/lib/revenue-targets.ts`](app/packages/frontend/src/lib/revenue-targets.ts) | How the page loads and saves targets |
| [`app/packages/frontend/src/components/targets-by-region-card.tsx`](app/packages/frontend/src/components/targets-by-region-card.tsx) | The "Targets by region" card, with the test switch |
| [`sql/check_targets.sql`](sql/check_targets.sql), [`sql/second_person_for_a_test.sql`](sql/second_person_for_a_test.sql) | The two statements I ran in the database |

The files are the parts that this feature added to a Fabric app project (Microsoft's default template of the Rayfin CLI).
They are not a complete project: start from your own working app. The project's `rayfin.yml` is not here, because it
holds workspace and model keys.

## The idea
```
Semantic model  <-- asks --  The app  <-- saves and loads -->  The app's own SQL database
(the numbers)                (a page)                           (what people typed)
```
The app never changes the semantic model: that connection only knows how to ask. What people type goes into a database
that belongs to the app. On the page the two meet: actual revenue from the model, the target from the database.

## What you need
1. A Fabric app that already works (see the guide linked above).
2. A workspace on a **Fabric capacity**. The database uses that capacity.
3. A coding agent. I used Claude Code. The project template brings instruction files ("skills") for agents, written by
   Microsoft, including one about data.

## The steps of the video
1. **The request**: message 1 in `prompts.txt`. The sentence that matters: *Enforce that on the server, not only in the page.*
2. **What the agent did**
   - switched the data service on (one setting in `rayfin/rayfin.yml`: `data: enabled: true`),
   - wrote the table as a small TypeScript class, with the rule right above it (`RevenueTarget.ts`),
   - deployed the server side first and ran its own checks against it: 13 of 14 passed. The miss: the server accepted a
     target of 0 (in this release, number limits are not turned into database rules), so the page checks the amount,
   - built the card, ran the tests, deployed.
3. **Read the rule yourself.** In `RevenueTarget.ts`:
   - `@authenticated('read')`: every signed-in person sees every target;
   - `create` with a policy: the owner of the new row must be the person who is asking;
   - `update` with the same policy, and a short list of fields that may change;
   - `delete` with the same policy.
4. **Save a target** in the app, refresh the page, and it is still there.
5. **Find it in the database.** The deploy created a SQL database item with the app's name. Fabric marks it as a child
   item of the app and asks you not to edit its schema there. Explorer, dbo, Tables, click the table: a data preview.
6. **A second person.** I had one user, so I inserted one row by hand in another name (`sql/second_person_for_a_test.sql`).
   In the app that row shows who set it, and its box is locked.
7. **Break the rule on purpose**: message 2 in `prompts.txt` adds a test switch. With it on, the page sends requests the
   rule must refuse.

## What the test showed
| Attempt (test switch on) | The server's answer |
|---|---|
| Save a new target under another person's name | Refused: "Could not insert row with given values." |
| Change another person's target | Refused: "Could not find item ..." The target stayed as it was |
| Remove another person's target | Refused. The row is still in the database |
| Change my own target | Saved |

## Three layers of permission
1. **Who can open the app**: Fabric. Share the app from its page (Share, Add person or group).
2. **What they can do with the app's own data**: the rule in the entity file.
3. **The numbers from the semantic model**: the app asks the model as the person who is looking, so that person needs
   permission on the model too. The Share dialog lists the model under "related items". Microsoft's documentation says
   the queries also need Build permission; I have one user and could not test that.

## Honest notes
- **Cost.** The database uses your capacity. Microsoft's pricing page says the compute is released after 15 minutes
  without activity, and storage is billed all the time. I did not measure it myself.
- **Roles.** Two are built in: signed in, and anonymous. Anything finer is built from the row and the person's sign-in,
  the way the owner rule is.
- **No admin.** In what we built, if the person who set a target leaves, nobody can change it from the app. The agent
  said so itself and offered to add one.
- **A real second user.** Mine was made up. Before real people use this, test with a real second account.
- **The agent types, you check.** I asked for the rule, I read the rule, and I tried to break it.
- **Deploy sign-in.** The command-line tool needs a Fabric sign-in that expires after about an hour. My second deploy
  ran into that; signing in again fixed it.
