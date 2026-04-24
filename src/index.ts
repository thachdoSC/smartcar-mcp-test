#!/usr/bin/env node
import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { TokenManager } from "./auth.js";
import { SmartcarClient } from "./client.js";
import * as vehicles from "./tools/connections.js";
import * as signals from "./tools/signals.js";
import * as commands from "./tools/commands.js";
import * as management from "./tools/management.js";

const server = new McpServer({
  name: "smartcar",
  version: "1.0.0",
});

const auth = new TokenManager();
const client = new SmartcarClient(auth);
const managementClient = new SmartcarClient(
  auth,
  process.env.SMARTCAR_MANAGEMENT_API_URL ?? "https://management.api.smartcar.com/v3"
);

vehicles.register(server, client);
signals.register(server, client);
commands.register(server, client);
management.register(server, managementClient);

const transport = new StdioServerTransport();
await server.connect(transport);
