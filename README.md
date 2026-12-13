# AssistDesk — AI Connect help-centre demo

A small, fictional IT help centre built with TensorPass AI Connect. The chat searches a read-only MCP tool containing public sample articles about sign-in, Wi-Fi, remote access and approved software requests.

[Open the project in StackBlitz](https://stackblitz.com/github/chinnadurai2026/assistdesk-ai-connect) to try it in your browser.

**The demo cannot read user accounts, tickets, devices or private support records.** It has no login database, API keys or customer data. Please do not enter real passwords, codes, ticket numbers or personal details.

## Try it

1. Install Node.js 24 or later.
2. Clone this repository and run `npm install`.
3. Run `npm start` and open `http://localhost:7107`.
4. Add AI Wallet to your browser and connect an AI account, or use a sign-in option shown by the chat.
5. Ask a sample question such as “I can’t sign in” or “My Wi-Fi keeps disconnecting.”

AI Connect runs the conversation on the visitor’s connected AI account. The page sends tool definitions and the selected help article results through its MCP endpoint; there is no model-provider key in this project.

## Security choices

- The only MCP tool is read-only and returns a maximum of three entries from a fixed sample dataset.
- The tool schema and server both cap search input at 120 characters and validate its type.
- The MCP endpoint accepts `POST` only and rejects request bodies larger than 64 KiB.
- No credentials, ticket lookup, account lookup, or write action exists in this demo.
- The interface warns visitors not to enter sensitive information.

These choices reduce the demo’s data exposure; they are not a substitute for a production security review. A real support service should authenticate its users, enforce authorization on the server, minimize logs, and avoid sending private records to an AI provider without an approved data-handling policy.

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Responsive help-centre page and AI Connect Web Component |
| `server.mjs` | HTTP server and Streamable HTTP MCP endpoint |
| `articles.mjs` | Fictional article dataset, bounded search schema and input validation |

## License

This demo is provided under the Apache License 2.0. AI Connect and its names remain the property of their respective owners.
