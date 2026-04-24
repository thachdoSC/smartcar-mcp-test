import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { SmartcarClient } from "../client.js";

export function register(server: McpServer, client: SmartcarClient): void {
  server.registerTool(
    "list_connections",
    {
      description: "List vehicle connections. Supports filtering by user, vehicle, or mode and pagination.",
      inputSchema: {
        userId: z.string().optional().describe("Filter by user ID"),
        vehicleId: z.string().optional().describe("Filter by vehicle ID"),
        vehicleMode: z
          .enum(["live", "simulated"])
          .optional()
          .describe("Filter by vehicle mode (defaults to live)"),
        pageNumber: z.number().int().positive().optional().describe("Page number (defaults to 1)"),
        pageSize: z.number().int().positive().optional().describe("Items per page (defaults to 10)"),
      },
    },
    async ({ userId, vehicleId, vehicleMode, pageNumber, pageSize }) => {
      try {
        const params = new URLSearchParams();
        if (userId) params.set("filter[userId]", userId);
        if (vehicleId) params.set("filter[vehicleId]", vehicleId);
        if (vehicleMode) params.set("filter[vehicle.mode]", vehicleMode);
        if (pageNumber !== undefined) params.set("page[number]", String(pageNumber));
        if (pageSize !== undefined) params.set("page[size]", String(pageSize));

        const query = params.size > 0 ? `?${params.toString()}` : "";
        const data = await client.get(`/connections${query}`);
        return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text" as const, text: String(e) }] };
      }
    }
  );

  server.registerTool(
    "get_connection",
    {
      description: "Get a specific user/vehicle connection for the application.",
      inputSchema: {
        connectionId: z.string().describe("The unique identifier for the connection"),
      },
    },
    async ({ connectionId }) => {
      try {
        const data = await client.get(`/connections/${connectionId}`);
        return { content: [{ type: "text" as const, text: JSON.stringify(data, null, 2) }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text" as const, text: String(e) }] };
      }
    }
  );

  server.registerTool(
    "delete_connection",
    {
      description: "Delete a specific user/vehicle connection for the application.",
      inputSchema: {
        connectionId: z.string().describe("The unique identifier for the connection"),
      },
    },
    async ({ connectionId }) => {
      try {
        await client.delete(`/connections/${connectionId}`);
        return { content: [{ type: "text" as const, text: "Connection deleted successfully." }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text" as const, text: String(e) }] };
      }
    }
  );

  server.registerTool(
    "delete_user",
    {
      description: "Delete a specific user for the application. All connections and other data is purged.",
      inputSchema: {
        userId: z.string().describe("The unique identifier for the user"),
      },
    },
    async ({ userId }) => {
      try {
        await client.delete(`/users/${userId}`);
        return { content: [{ type: "text" as const, text: "User deleted successfully." }] };
      } catch (e) {
        return { isError: true, content: [{ type: "text" as const, text: String(e) }] };
      }
    }
  );
}
