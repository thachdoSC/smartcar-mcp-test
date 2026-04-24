import { TokenManager } from "./auth.js";

export class SmartcarClient {
  private baseUrl: string;

  constructor(private auth: TokenManager, baseUrl?: string) {
    this.baseUrl = baseUrl ?? process.env.SMARTCAR_API_URL ?? "https://vehicle.api.smartcar.com/v3";
  }

  async get(path: string, userId?: string): Promise<unknown> {
    const token = await this.auth.getToken();
    const headers: Record<string, string> = { Authorization: `Bearer ${token}` };
    if (userId) headers["sc-user-id"] = userId;

    const res = await fetch(`${this.baseUrl}${path}`, { headers });
    if (!res.ok) {
      throw new Error(`Smartcar ${res.status}: ${await res.text()}`);
    }
    return res.json();
  }

  async delete(path: string): Promise<void> {
    const token = await this.auth.getToken();
    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    });
    if (!res.ok) {
      throw new Error(`Smartcar ${res.status}: ${await res.text()}`);
    }
  }

  async post(path: string, userId?: string, body?: unknown): Promise<unknown> {
    const token = await this.auth.getToken();
    const headers: Record<string, string> = {
      Authorization: `Bearer ${token}`,
      "Content-Type": "application/json",
    };
    if (userId) headers["sc-user-id"] = userId;

    const res = await fetch(`${this.baseUrl}${path}`, {
      method: "POST",
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
    });
    if (!res.ok) {
      throw new Error(`Smartcar ${res.status}: ${await res.text()}`);
    }
    return res.json();
  }
}
