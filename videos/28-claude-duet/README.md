# Master Claude Duet in 15 Minutes: Full Tutorial + Comparison

Video: coming soon on the PBI101 channel.

**Claude Duet** is Anthropic's proactive agent: an app (web, iPhone, Android, Mac) with its own computer and browser in the
cloud. It goes through the apps you connected a few times a day, sends a short brief every morning, and messages you
first when something can't wait. It uses the memory, skills, plugins and connectors of your Claude account, and it can
start Claude Code sessions.

This folder has what you need to repeat the video's demos:
- [`prompts.md`](prompts.md): every message I typed to Duet, in order, and what happened.
- [`comparison.md`](comparison.md): the Claude family and the other proactive agents, with links to the vendors' pages.
- [`data/aurora_sales.csv`](data/aurora_sales.csv): the synthetic sales file of the dashboard demo (Aurora Outdoor, a
  made-up company; 7,698 orders, January 2025 to November 2026).
- [`check_dashboard.py`](check_dashboard.py): the numbers the dashboard should show, computed straight from the file
  (standard library only: `python check_dashboard.py data/aurora_sales.csv`).

## What you need
- A paid Claude plan: Pro, Max, Ultra or Team (Enterprise: private beta). No extra price; Duet uses your plan's limits,
  and the background checks count too.
- A supported country (at the time of the video: more than 150 countries, not yet the EU, the UK or Switzerland).
- On Windows there is no app: use `claude.ai/duet` in the browser.

## A tip from the dashboard demo
The file has 5 rows that are exact copies of other rows: the order number was dropped when the file was made, so two
different orders with the same date, customer region, product, quantity and amount look the same. Duet counted them once
and said so. `check_dashboard.py` prints the numbers both ways. Always check what an agent assumed.
