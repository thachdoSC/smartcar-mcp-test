import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { SmartcarClient } from "../client.js";

export function register(server: McpServer, client: SmartcarClient): void {
  server.registerTool(
    "list_applications",
    {
      description: "List all Smartcar applications in your organization.",
      inputSchema: {},
    },
    async () => {
      try {
        const data = await client.get("/applications");
        return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text" as const, text: String(e) }] };
      }
    }
  );

  server.registerTool(
    "get_application",
    {
      description: "Get details for a specific Smartcar application.",
      inputSchema: {
        applicationId: z.string().describe("The unique identifier for the application"),
      },
    },
    async ({ applicationId }) => {
      try {
        const data = await client.get(`/applications/${applicationId}`);
        return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text" as const, text: String(e) }] };
      }
    }
  );

  server.registerTool(
    "list_application_secrets",
    {
      description: "List secrets for a Smartcar application. Secret values are not included in the response.",
      inputSchema: {
        applicationId: z.string().describe("The unique identifier for the application"),
      },
    },
    async ({ applicationId }) => {
      try {
        const data = await client.get(`/applications/${applicationId}/secrets`);
        return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text" as const, text: String(e) }] };
      }
    }
  );
}
