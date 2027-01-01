import { apiDocsCategories } from "@/lib/api-docs-data";

// Endpoints defined in lib/api.ts and used on the /connect page.
// Add an entry here when a screen starts calling a new endpoint.
const UI_ENDPOINTS: { method: string; path: string }[] = [
  { method: "GET", path: "/user/api/v1/users/profile" },
  { method: "GET", path: "/portal/api/v1/spaces" },
  { method: "GET", path: "/quota/api/v1/credit/spaces/{spaceSeq}/{serviceType}" },
  { method: "GET", path: "/quota/api/v1/credit/spaces/{spaceSeq}/{serviceType}/histories" },
  { method: "GET", path: "/auth/api/v1/api-keys" },
  { method: "POST", path: "/auth/api/v1/api-keys" },
  { method: "GET", path: "/auth/api/v1/api-keys/active" },
  { method: "GET", path: "/auth/api/v1/api-keys/{apiKey}" },
  { method: "PATCH", path: "/auth/api/v1/api-keys/{apiKey}" },
  { method: "DELETE", path: "/auth/api/v1/api-keys/{apiKey}" },
  { method: "PATCH", path: "/auth/api/v1/api-keys/{apiKey}/revoke" },
  { method: "GET", path: "/auth/api/v1/auth/sign-in/social" },
];

// Endpoints on the docs pages are included so that "Try it" works for all of them.
const ALLOWED_ENDPOINTS = [
  ...Object.values(apiDocsCategories).flatMap((category) => category.endpoints),
  ...UI_ENDPOINTS,
].map(({ method, path }) => ({ method, segments: path.slice(1).split("/") }));

function matchesSegment(template: string, value: string): boolean {
  if (!template.startsWith("{")) return template === value;
  return template.endsWith("Seq}")
    ? /^[0-9]+$/.test(value)
    : /^[A-Za-z0-9_-]+$/.test(value);
}

/**
 * Returns the backend path to call, or null when the portal does not use the endpoint.
 * Matched segments contain no character that URL parsing would rewrite, so the returned
 * path is exactly what gets requested.
 */
export function resolveProxyPath(
  method: string,
  segments: string[]
): string | null {
  const allowed = ALLOWED_ENDPOINTS.some(
    (endpoint) =>
      endpoint.method === method &&
      endpoint.segments.length === segments.length &&
      endpoint.segments.every((template, i) =>
        matchesSegment(template, segments[i])
      )
  );
  return allowed ? `/${segments.join("/")}` : null;
}
