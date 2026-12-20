# PBI101 · Data + AI, minus the boring part

Materials for the **[PBI101 YouTube channel](https://www.youtube.com/@pbi101)**: hands-on Power BI, Microsoft Fabric, AI agents and AI skills.

Every video gets its own folder with what you need to rebuild the demo yourself:
- the Power BI project (PBIP);
- the sample data and the script that generates it;
- the code from the video (TMDL, DAX, SQL, Python);
- notebooks, when there are any.

```sql
SELECT magic FROM your_data;
```

## Videos

| # | Video | Topic | Materials |
|---|---|---|---|
| 02 | [Power BI Object-Level Security (OLS) in Under 8 Min: Zero Errors](https://youtu.be/6vz2SXUkJ68) | OLS setup in TMDL view + 3 ways to fix the broken visuals (separate reports, field parameters + RLS, role detector) | [videos/02-ols-deep-dive](videos/02-ols-deep-dive) |
| 03 | [AI Skills for Power BI: One Prompt Redesigned My Report](https://youtu.be/nTnlCX3A_UM) | Microsoft's Skills for Fabric in Claude Code: redesign a report with one prompt, make the model AI-ready, and see why business context matters (episode 1 of a series) | [videos/03-ai-skills-intro](videos/03-ai-skills-intro) |
| 04 | [Power BI User-Aware Calculated Columns: 3 Real Uses](https://youtu.be/m5PyxkMSYhI) | Expression Context = User Context: a 'my region' column for every manager without RLS, labels in the viewer's language (and the slicer gotcha), sensitive values redacted per role, the zero-byte column | [videos/04-user-aware-columns](videos/04-user-aware-columns) |
| 05 | [ChatGPT Inside Your SQL Query: Fabric AI Functions](https://youtu.be/tG6wGB8_YcI) | AI functions in Fabric Warehouse T-SQL: hidden angry 5-star reviews, inbox triage, emails to typed columns, every language, aggregate-then-ask, drafted replies, PII scrub, prompting as a spec, and storing the answers (only new rows go to the AI) | [videos/05-fabric-ai-functions](videos/05-fabric-ai-functions) |
| 06 | [Build a Fabric Data Agent in 5 Minutes (+ Prod Checklist)](https://youtu.be/KOMo49vQUAc) | A Fabric data agent on a Power BI semantic model: create it, add the model and tables, read the DAX it writes, fix a non-deterministic answer with agent instructions, publish; then the 6 checks before production (identity, one narrow job, known sources, dev/test/prod with Git, audit path, change requests) | [videos/06-fabric-data-agent](videos/06-fabric-data-agent) |
| 07 | [Connect ChatGPT to Power BI with a Fabric Data Agent (MCP)](https://youtu.be/FdP5rTgeqC4) | The published Fabric data agent's MCP endpoint in ChatGPT: copy the address in Fabric, a one-time Entra app registration, add a custom MCP server, sign in, ask a real question, build a one-page HTML report from the answers; plus 5 security points | [videos/07-data-agent-mcp](videos/07-data-agent-mcp) |
| 08 | [Make Power BI Copilot Answer Right: Prep Data for AI](https://youtu.be/Ybn1boUXbt4) | Copilot in the Power BI service answered "+143%" for this year vs last year; Prep data for AI fixed it: a simpler AI data schema, AI instructions (fiscal year, "this year", same dates) and a verified answer, with Copilot's real answers before and after and the Fabric IQ catch | [videos/08-copilot-prep-data-ai](videos/08-copilot-prep-data-ai) |
| 09 | [Copilot Built My Power BI Report in 17 Seconds (1 Trap)](https://youtu.be/6HiZLJL3kQI) | Copilot in the Power BI service builds a report from a semantic model: what has to be turned on, the prompt shape that gives a clean page, editing visuals with prompts, a second page, a theme, saving; then the date trap ("fiscal year to date" cards with all 22 months), the page-filter fix and the minimum permissions for a self-service builder | [videos/09-copilot-build-report](videos/09-copilot-build-report) |
| 10 | [I Asked My Power BI Data Out Loud. It Answered.](https://youtu.be/8n7tPQphRkA) | Talking to a Power BI semantic model by voice: ChatGPT voice chat calling a Fabric data agent through MCP, a real recording of three questions (the year so far, the best month, one thing to fix), every number checked against the model, the honest limits (about a minute per answer, headlines only) and why the model is the work that lasts | [videos/10-talk-to-data-by-voice](videos/10-talk-to-data-by-voice) |
| 11 | [Real-Time Orders in Fabric: Teams Alert + AI Agent](https://youtu.be/X25d1Z-HTrw) | Fabric Real-Time Intelligence end to end: orders through an Eventstream into an Eventhouse, an Activator rule, and a Copilot Studio agent in Teams that explains the alert (simulated store, phone page, setup scripts) | [videos/11-live-orders-alert](videos/11-live-orders-alert) |
| 12 | [Real Weather in Fabric: Rain Alert + AI Agent in Teams](https://youtu.be/1_e6TUSKjxs) | Part 2: real weather for 17 cities joined with the live orders, a second rule (rain started in a city), and the agent saying what rain usually does to sales (weather feed, weather-aware store, agent / rule / flow scripts) | [videos/12-weather-joins-orders](videos/12-weather-joins-orders) |
| 13 | [I Put My Power BI Dashboard in VR (Fabric Apps Guide)](https://youtu.be/wNoeba0Glvs) | Fabric Apps, step by step (what they are, what you need, a simple app built by an AI agent from one prompt, what it costs on your capacity), then the extreme: a VR room on a real semantic model, with boards, a basket, scales, Saturn and a Fabric data agent (the prompts, the whole app project, install steps) | [videos/13-fabric-apps-vr](videos/13-fabric-apps-vr) |
| 14 | [Microsoft Fabric Eventstream for Beginners: Step by Step](https://youtu.be/p1v7tNulW38) | Eventstream from an empty workspace, click by click: a custom endpoint source, the data preview, an Eventhouse table as the destination, and a filter that sends big orders to a second table (the store notebook + the steps) | [videos/14-eventstream-basics](videos/14-eventstream-basics) |
| 15 | [Fabric Eventhouse and KQL for Beginners: Step by Step](https://youtu.be/-dYfZbnaf30) | The Eventhouse and its KQL database, then KQL one step at a time: take, count, where, project, summarize, ago, bin, render, a stored function (every query of the video + a script that adds a day of orders) | [videos/15-eventhouse-kql](videos/15-eventhouse-kql) |
| 16 | [Fabric Real-Time Dashboard for Beginners: Step by Step](https://youtu.be/SFLM0AAo1ks) | A Real-Time Dashboard from an empty page: four tiles (time chart, KPI, bar chart, table), a Region filter with a parameter, automatic refresh (every tile query, ready to paste) | [videos/16-realtime-dashboard](videos/16-realtime-dashboard) |
| 17 | [Fabric Activator for Beginners: Step by Step](https://youtu.be/R2eB3odh-OQ) | Activator from an empty item: connect an Eventstream, a rule for big orders, an object per region, a rule for a region that went quiet, both with a Teams message (every click and the settings of both rules) | [videos/17-activator-alerts](videos/17-activator-alerts) |
| 18 | [Fabric Data Agent for Beginners: Step by Step](https://youtu.be/aBbjOcO4z0Y) | A data agent from an empty item on a KQL database: three questions, a guess and a wrong answer, then agent instructions, data source instructions and one example query (every text that was pasted) | [videos/18-data-agent-basics](videos/18-data-agent-basics) |
| 19 | [Copilot Studio Agent for Beginners: Fabric Data in Teams](https://youtu.be/Xoq4z3aTRNA) | A Copilot Studio agent from an empty page: instructions, a Fabric data agent as its only tool, a test, one fix, a Teams channel, Publish (the instructions and every step) | [videos/19-copilot-studio-agent](videos/19-copilot-studio-agent) |
| 20 | [Power Automate for Beginners: Fabric Alert to a Teams Agent](https://youtu.be/KksM2Do3QkY) | Two flows by clicking: a button flow that posts a question into a Teams chat as you, then the same action started by a Fabric Activator rule through a custom action (every setting and both message texts) | [videos/20-power-automate-flow](videos/20-power-automate-flow) |
| 25 | [Power BI Desktop for Apps: Build a Fabric App with AI](https://youtu.be/xjxbHfnINy0) | Power BI Desktop for Apps (preview): a semantic model, a few sentences, and an agent builds a Fabric app; two mistakes it made and how they were caught (my prompts, the DAX the agent wrote before and after the fixes, two check queries) | [videos/25-desktop-for-apps](videos/25-desktop-for-apps) |
| 26 | [Fabric Apps: Save Data from Your App, with Permissions](https://youtu.be/ueqCxFe_tI8) | A Fabric app that saves what people type: its own SQL database in Fabric, an owner-only rule enforced on the server, and a test that tries to break it (my two prompts, the file with the rule, the page code, the SQL I ran) | [videos/26-fabric-app-data-entry](videos/26-fabric-app-data-entry) |
| 27 | [What Is Microsoft Fabric IQ? A Beginner's Guide + Real Demo](https://youtu.be/mV1OPelTtIQ) | Fabric IQ in plain words, and a small ontology built click by click: entity types, relationships and one business rule, with an agent's answer before and after the rule (four lakehouse tables, their generator, the prompts, the steps) | [videos/27-fabric-iq-basics](videos/27-fabric-iq-basics) |
| 28 | [Master Claude Duet in 15 Minutes: Full Tutorial + Comparison](https://youtu.be/-_3bV7lJmdg) | Claude Duet, Anthropic's proactive agent, screen by screen: channels, tasks that message you first, its cloud browser, a dashboard from a file, routines, approvals, plugins, and a comparison with the Claude family and other proactive agents (the prompts, the synthetic sales file and a checker) | [videos/28-claude-duet](videos/28-claude-duet) |
| 29 | [GPT-6.3 Watched a Video and Updated My Power BI Report](https://youtu.be/cSaRh_i1PDA) | ChatGPT (GPT-6.3 Astra) connected to a Fabric Data Warehouse with MCP: it counts the products in a short video of store shelves, writes the count with SQL, and a Power BI report updates by itself (the connection step by step, the prompts, the SQL, the report as a PBIP project) | [videos/29-gpt63-video-to-warehouse](videos/29-gpt63-video-to-warehouse) |

## How to use the materials

1. Download or clone this repo, then open the video's folder.
2. Power BI projects are in **PBIP** format (plain-text files). Open the `.pbip` file in Power BI Desktop, then **Refresh**: the sample data loads straight from this repo on GitHub, so there's nothing to point at.
3. Scripts can be copied as-is: TMDL goes into TMDL view, DAX into a measure or DAX query view, notebooks into a Fabric workspace.

## Folder layout

```
videos/
  NN-short-topic/
    README.md        what the video shows, the steps, links
    pbip/            Power BI project (PBIP)
    data/            synthetic sample data
    build_report.py  regenerates the data and the whole PBIP
    scripts/         TMDL / SQL / Python from the video
    dax/             the DAX from the video
    notebooks/       Fabric notebooks (when relevant)
```

## Safe to share

All data here is **synthetic**. Before anything is published, it is scanned and cleaned of accounts, emails, tenant/workspace ids, Fabric/OneLake addresses, connection strings, local paths and keys. If you ever spot something that looks sensitive, please open an issue.

## Find me

- 🎬 YouTube: [@pbi101](https://www.youtube.com/@pbi101)
- 🌐 Consulting: [pbi101.com](https://pbi101.com)
- ✍️ Articles: [Data Ninja AI Lab](https://shai-kr.github.io/data-ninja-ai-lab)
- 💼 LinkedIn: [Shai Karmani](https://www.linkedin.com/in/shai-kr)

Code and samples are under the [MIT license](LICENSE).
