# {{name}}

A Model Context Protocol (MCP) server.

## Develop

```bash
npm install
npm run dev
```

`npm run dev` runs the server with `tsx watch`, so changes to `src/index.ts`
restart the process automatically.

## Build and run

```bash
npm run build
npm start
```

This compiles to `dist/` and runs the compiled JS.

## Use with Claude Desktop

Add this to your Claude Desktop config:

```json
{
  "mcpServers": {
    "{{name}}": {
      "command": "node",
      "args": ["/absolute/path/to/{{name}}/dist/index.js"]
    }
  }
}
```

## Submit to the directory

Once your server is on a public GitHub repo with an OSI-approved license,
submit it at <https://mcpappsfoundry.com/submit>.
