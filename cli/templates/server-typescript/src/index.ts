import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { z } from "zod";

const server = new McpServer({
  name: "{{name}}",
  version: "0.1.0",
});

server.registerTool(
  "echo",
  {
    title: "Echo",
    description: "Return the input text unchanged. Useful as a smoke test.",
    inputSchema: {
      text: z.string().describe("Text to echo back"),
    },
  },
  async ({ text }) => ({
    content: [{ type: "text", text }],
  }),
);

const transport = new StdioServerTransport();
await server.connect(transport);
