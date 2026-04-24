import "dotenv/config";

export class TokenManager {
  private token: string | null = null;
  private expiresAt: number = 0;

  async getToken(): Promise<string> {
    if (this.token && Date.now() < this.expiresAt - 60_000) {
      return this.token;
    }
    await this.refresh();
    return this.token!;
  }

  private async refresh(): Promise<void> {
    const clientId = process.env.SMARTCAR_CLIENT_ID;
    const clientSecret = process.env.SMARTCAR_CLIENT_SECRET;
    if (!clientId || !clientSecret) {
      throw new Error("SMARTCAR_CLIENT_ID and SMARTCAR_CLIENT_SECRET must be set");
    }

    const authUrl = process.env.SMARTCAR_AUTH_URL ?? "https://iam.smartcar.com";

    const res = await fetch(`${authUrl}/oauth2/token`, {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: new URLSearchParams({
        grant_type: "client_credentials",
        client_id: clientId,
        client_secret: clientSecret,
      }).toString(),
    });

    if (!res.ok) {
      throw new Error(`Auth failed (${res.status}): ${await res.text()}`);
    }

    const data = (await res.json()) as { access_token: string; expires_in: number };
    this.token = data.access_token;
    this.expiresAt = Date.now() + data.expires_in * 1000;
  }
}
