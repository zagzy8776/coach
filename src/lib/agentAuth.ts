/**
 * Shared secret for bot-to-app write requests.
 *
 * Write endpoints must fail closed when the secret is missing or invalid;
 * misconfiguration must never turn them into anonymous write paths.
 */
function safeEqual(a: string, b: string): boolean {
  if (a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return diff === 0;
}

export function agentGuard(request: Request): Response | null {
  const expected = process.env.AGENT_API_KEY;
  if (!expected) {
    return Response.json(
      { error: "AGENT_API_KEY is not configured on the server" },
      { status: 503 },
    );
  }

  const supplied = request.headers.get("x-agent-key");
  if (!supplied || !safeEqual(supplied, expected)) {
    return Response.json({ error: "unauthorized" }, { status: 401 });
  }

  return null;
}