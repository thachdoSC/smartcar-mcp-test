import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { SmartcarClient } from "../client.js";

const connectionSchema = {
  vehicle_id: z.string().describe("Vehicle ID from list_connections"),
  user_id: z.string().describe("User ID from list_connections (sent as sc-user-id header)"),
};

type TextContent = { type: "text"; text: string };
const ok = (data: unknown): { content: TextContent[] } => ({
  content: [{ type: "text", text: JSON.stringify(data, null, 2) }],
});
const err = (e: unknown): { isError: true; content: TextContent[] } => ({
  isError: true,
  content: [{ type: "text", text: String(e) }],
});

export function register(server: McpServer, client: SmartcarClient): void {
  server.registerTool(
    "lock_vehicle",
    {
      description: "Lock the doors of a vehicle",
      inputSchema: connectionSchema,
      annotations: { destructiveHint: false },
    },
    async ({ vehicle_id, user_id }) => {
      try {
        return ok(await client.post(`/vehicles/${vehicle_id}/commands/security/lock`, user_id));
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    "unlock_vehicle",
    {
      description: "Unlock the doors of a vehicle",
      inputSchema: connectionSchema,
      annotations: { destructiveHint: true },
    },
    async ({ vehicle_id, user_id }) => {
      try {
        return ok(await client.post(`/vehicles/${vehicle_id}/commands/security/unlock`, user_id));
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    "start_charge",
    {
      description: "Start charging an electric vehicle",
      inputSchema: connectionSchema,
      annotations: { destructiveHint: false },
    },
    async ({ vehicle_id, user_id }) => {
      try {
        return ok(await client.post(`/vehicles/${vehicle_id}/commands/charge/start`, user_id));
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    "stop_charge",
    {
      description: "Stop charging an electric vehicle",
      inputSchema: connectionSchema,
      annotations: { destructiveHint: false },
    },
    async ({ vehicle_id, user_id }) => {
      try {
        return ok(await client.post(`/vehicles/${vehicle_id}/commands/charge/stop`, user_id));
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    "set_charge_limit",
    {
      description: "Set the maximum charge percentage for a vehicle battery (50–100%)",
      inputSchema: {
        ...connectionSchema,
        percent: z
          .number()
          .int()
          .min(50)
          .max(100)
          .describe("Desired charge limit percentage (50–100)"),
      },
      annotations: { destructiveHint: false },
    },
    async ({ vehicle_id, user_id, percent }) => {
      try {
        return ok(
          await client.post(
            `/vehicles/${vehicle_id}/commands/charge/set-limit`,
            user_id,
            { data: { attributes: { percent } } }
          )
        );
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    "set_navigation_destination",
    {
      description: "Set a destination in the vehicle's navigation system",
      inputSchema: {
        ...connectionSchema,
        latitude: z
          .number()
          .min(-90)
          .max(90)
          .describe("Latitude of the destination (-90 to 90)"),
        longitude: z
          .number()
          .min(-180)
          .max(180)
          .describe("Longitude of the destination (-180 to 180)"),
      },
      annotations: { destructiveHint: false },
    },
    async ({ vehicle_id, user_id, latitude, longitude }) => {
      try {
        return ok(
          await client.post(
            `/vehicles/${vehicle_id}/commands/navigation/set-destination`,
            user_id,
            { data: { attributes: { latitude, longitude } } }
          )
        );
      } catch (e) {
        return err(e);
      }
    }
  );
}
