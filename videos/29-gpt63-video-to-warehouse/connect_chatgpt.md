# Connect ChatGPT to the Fabric Data Warehouse MCP server

Tested on 2026-12-19 with ChatGPT Desktop for Windows (Business workspace). The server is in preview, so names can change.

## 1. The address
```
https://api.fabric.microsoft.com/v1/mcp/dataPlane/workspaces/YOUR-WORKSPACE-KEY/items/YOUR-WAREHOUSE-KEY/sqlEndpoint
```
Both keys are in the address bar when the Warehouse is open in Fabric: the first after `/groups/`, the second after `/warehouses/`.

## 2. The app registration in Microsoft Entra (once)
1. Entra admin center -> App registrations -> New registration. Accounts in this organizational directory only.
2. Authentication -> Add a platform -> **Mobile and desktop applications** -> paste the **Callback URL** that ChatGPT shows in
   its "Add custom MCP server" window (step 3). Allow public client flows. No secret.
3. Copy the **Application (client) ID**.
4. API permissions -> Add -> **Power BI Service** -> Delegated:
   - `Item.ReadWrite.All`
   - `Item.Execute.All`

   then **Grant admin consent**. These two are what the server asks for in its own error message ("Required scopes: ..."). With less
   than that, ChatGPT only says "We couldn't confirm connection, check the app settings".

They are wide permissions: every Fabric item the signed-in person can reach, not only this Warehouse. The person's own rights in
Fabric are still the limit.

## 3. ChatGPT
Plugins -> **Add** -> **Add custom MCP server**
| Field | Value |
|---|---|
| Name | Fabric Warehouse |
| Description | Runs SQL in my Fabric Warehouse: reads the product list, saves shelf counts. |
| Server URL | the address of step 1 |
| Authentication | OAuth |
| Advanced: registration method | User-Defined OAuth Client |
| OAuth client ID | from step 2 |
| Token endpoint auth method | none |
| Auth URL, Token URL | replace `organizations` with your tenant (your domain works) |
| Server supports PKCE (S256) | ticked |

Tick "I understand and want to continue", create it, and sign in with your own account.

## 4. The two keys, again
For every query the tool asks for a `workspaceId` and an `itemId`, even though both are already in the address. Write them in the
plugin's description (the plugin's Settings -> App description), and the model finds them alone:
```
Runs SQL in my Fabric Warehouse: reads the product list, saves shelf counts.
Always use workspaceId YOUR-WORKSPACE-KEY and itemId YOUR-WAREHOUSE-KEY.
```

## 5. If it doesn't work
- "We couldn't confirm connection": the permissions of step 2.4. If the app already had a consent, new permissions need
  **Grant admin consent** again; the sign-in window will not ask for them.
- The plugin exists but has no tools: Reconnect, then Settings -> Refresh tools.
- The capacity must be running.
- Keep "Use only this connection" in your prompts, so the model doesn't look for another way.
