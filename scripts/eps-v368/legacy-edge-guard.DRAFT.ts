// Review only. Do not deploy blindly. Affected endpoint should call immediately
// after its OPTIONS response, before parsing body or invoking any side effect.
// The imported version is already used in an inspected deployed function.
import { createClient } from "npm:@supabase/supabase-js@2.112.4";
export async function legacyEdgeDenial(req: Request): Promise<401 | 403 | null> {
  try {
    const bearer = req.headers.get("authorization") ?? "";
    if (!bearer.startsWith("Bearer ")) return 401;
    const token = bearer.slice(7);
    const url = Deno.env.get("SUPABASE_URL");
    const service = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY");
    if (!url || !service) return 401;
    const server = createClient(url, service, {
      auth: { persistSession: false, autoRefreshToken: false },
    });
    // Supported Auth SDK signature verification with project JWKS/legacy fallback.
    const { data: verified, error: verifyError } = await server.auth.getClaims(token);
    if (verifyError || !verified?.claims) return 401;
    const claims = verified.claims;
    if (claims.role === "wch_referent" ||
        String(claims.app_metadata?.eps_restricted_pending ?? "") === "true") return 403;
    // A public anon JWT is not an authorized user. This adapter is ONLY for
    // the ten identified interactive endpoints, not scheduler or webhook paths.
    if (claims.role !== "authenticated" || typeof claims.sub !== "string") return 403;
    const { data: userResult, error: userError } = await server.auth.getUser(token);
    if (userError || !userResult?.user || userResult.user.id !== claims.sub) return 401;
    if (String(userResult.user.app_metadata?.eps_restricted_pending ?? "") === "true") return 403;
    const { data: profile, error: profileError } = await server.from("profiles")
      .select("role,actif").eq("id", claims.sub).maybeSingle();
    if (profileError) return 401;
    if (!profile || profile.actif !== true || profile.role === "referent_wheelchairs") return 403;
    return null;
  } catch {
    return 401;
  }
}
