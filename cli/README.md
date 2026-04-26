# mcpappfoundry

Scaffold Model Context Protocol (MCP) apps with one command.

```bash
npx mcpappfoundry new my-mcp-app
cd my-mcp-app
npm install
npm run dev
```

The bundled template ships a TypeScript MCP server with stdio transport,
zod-validated tool inputs, and one example tool — ready to extend.

## Templates

```bash
npx mcpappfoundry --list
```

| ID | Description |
| -- | ----------- |
| `server-typescript` | TypeScript MCP server with stdio transport (default) |

More templates are added over time. Suggest one at <https://github.com/mcpappsfoundry/mcpapps>.

## Submitting your app

Once published on a public GitHub repo with an OSI-approved license,
submit it for inclusion at <https://mcpappsfoundry.com/submit>.
