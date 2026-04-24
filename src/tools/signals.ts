import { McpServer } from "@modelcontextprotocol/sdk/server/mcp.js";
import { z } from "zod";
import { SmartcarClient } from "../client.js";

// All signal codes derived from the OpenAPI spec SignalBody discriminator mapping.
const SIGNAL_CODES = [
  // Charge
  "charge-activelimit",
  "charge-amperage",
  "charge-amperagemax",
  "charge-amperagerequested",
  "charge-chargelimits",
  "charge-chargeportstatuscolor",
  "charge-chargerate",
  "charge-chargerecords",
  "charge-chargerphases",
  "charge-chargetimers",
  "charge-chargingconnectortype",
  "charge-detailedchargingstatus",
  "charge-energyadded",
  "charge-fastchargertype",
  "charge-ischarging",
  "charge-ischargingcableconnected",
  "charge-ischargingcablelatched",
  "charge-ischargingportflapopen",
  "charge-isfastchargerpresent",
  "charge-timetocomplete",
  "charge-voltage",
  "charge-wattage",
  // Climate
  "climate-externaltemperature",
  "climate-internaltemperature",
  // Closure
  "closure-doors",
  "closure-enginecover",
  "closure-fronttrunk",
  "closure-islocked",
  "closure-reartrunk",
  "closure-sunroof",
  "closure-windows",
  // Connectivity
  "connectivitysoftware-currentfirmwareversion",
  "connectivitystatus-isasleep",
  "connectivitystatus-isdigitalkeypaired",
  "connectivitystatus-isonline",
  // Diagnostics
  "diagnostics-abs",
  "diagnostics-activesafety",
  "diagnostics-airbag",
  "diagnostics-brakefluid",
  "diagnostics-driverassistance",
  "diagnostics-dtccount",
  "diagnostics-dtclist",
  "diagnostics-emissions",
  "diagnostics-evbatteryconditioning",
  "diagnostics-evcharging",
  "diagnostics-evdriveunit",
  "diagnostics-evhvbattery",
  "diagnostics-lighting",
  "diagnostics-mil",
  "diagnostics-oillife",
  "diagnostics-oilpressure",
  "diagnostics-oiltemperature",
  "diagnostics-telematics",
  "diagnostics-tirepressure",
  "diagnostics-tirepressuremonitoring",
  "diagnostics-transmission",
  "diagnostics-washerfluid",
  "diagnostics-waterinfuel",
  // HVAC
  "hvac-cabintargettemperature",
  "hvac-iscabinhvacactive",
  "hvac-isfrontdefrosteractive",
  "hvac-isreardefrosteractive",
  "hvac-issteeringheateractive",
  // Internal combustion engine
  "internalcombustionengine-amountremaining",
  "internalcombustionengine-fuellevel",
  "internalcombustionengine-oillife",
  "internalcombustionengine-range",
  // Location
  "location-isathome",
  "location-preciselocation",
  // Low voltage battery
  "lowvoltagebattery-stateofcharge",
  "lowvoltagebattery-status",
  // Motion
  "motion-currentspeed",
  // Odometer
  "odometer-traveleddistance",
  // Service
  "service-isinservice",
  "service-records",
  // Surveillance
  "surveillance-brand",
  "surveillance-isenabled",
  // Traction battery
  "tractionbattery-availablenominalcapacities",
  "tractionbattery-estimatedrange",
  "tractionbattery-idealrange",
  "tractionbattery-isheateractive",
  "tractionbattery-maxrangechargecounter",
  "tractionbattery-nominalcapacity",
  "tractionbattery-range",
  "tractionbattery-ratedrange",
  "tractionbattery-stateofcharge",
  // Transmission
  "transmission-drivemode",
  "transmission-gearstate",
  // Vehicle identification
  "vehicleidentification-exteriorcolor",
  "vehicleidentification-nickname",
  "vehicleidentification-packages",
  "vehicleidentification-trim",
  "vehicleidentification-vin",
  // Vehicle user account
  "vehicleuseraccount-permissions",
  "vehicleuseraccount-role",
  // Wheel
  "wheel-style",
  "wheel-tires",
] as const;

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
    "get_signals",
    {
      description:
        "List all available signals for a vehicle with their current values and status. Use this to discover which signals a vehicle supports before calling get_signal.",
      inputSchema: {
        ...connectionSchema,
        pageNumber: z.number().int().positive().optional().describe("Page number (defaults to 1)"),
        pageSize: z.number().int().positive().optional().describe("Items per page (defaults to 10)"),
      },
    },
    async ({ vehicle_id, user_id, pageNumber, pageSize }) => {
      try {
        const params = new URLSearchParams();
        if (pageNumber !== undefined) params.set("page[number]", String(pageNumber));
        if (pageSize !== undefined) params.set("page[size]", String(pageSize));
        const query = params.size > 0 ? `?${params.toString()}` : "";
        return ok(await client.get(`/vehicles/${vehicle_id}/signals${query}`, user_id));
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    "get_signal",
    {
      description: "Get the current value of a single vehicle signal by its code.",
      inputSchema: {
        ...connectionSchema,
        signal_code: z.enum(SIGNAL_CODES).describe("Signal code to retrieve"),
      },
    },
    async ({ vehicle_id, user_id, signal_code }) => {
      try {
        return ok(await client.get(`/vehicles/${vehicle_id}/signals/${signal_code}`, user_id));
      } catch (e) {
        return err(e);
      }
    }
  );
}
