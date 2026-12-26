import { env } from "cloudflare:workers";
import { createRemoteJWKSet, jwtVerify } from "jose";

export async function hasValidAccess(request: Request): Promise<boolean> {
  try {
    const { TEAM_DOMAIN, POLICY_AUD } = env;
    if (!TEAM_DOMAIN || !POLICY_AUD) throw new Error("Access config missing");

    const token = request.headers.get("cf-access-jwt-assertion");
    if (!token) throw new Error("No Access token");

    const keys = createRemoteJWKSet(new URL(`${TEAM_DOMAIN}/cdn-cgi/access/certs`));
    await jwtVerify(token, keys, {
      issuer: TEAM_DOMAIN,
      audience: POLICY_AUD,
      algorithms: ["RS256"],
      requiredClaims: ["exp"],
    });
    return true;
  } catch (error) {
    console.warn("Access check failed:", error instanceof Error ? error.message : error);
    return false;
  }
}