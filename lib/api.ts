// One helper for every call to the Express server (use in client components).
//   const items = await api<Equipment[]>("/equipment/mine");
//   await api("/equipment", { method: "POST", body: { name: "Drill" } });
// Private routes get the JWT automatically. For public routes pass auth: false.

// Server address. The fallback is used if the env variable is missing on Vercel.
const BASE_URL = (
  process.env.NEXT_PUBLIC_API_BASE_URL || "https://gearloop-server-ten.vercel.app"
).replace(/\/$/, "");

let cachedToken: string | null = null;
let cachedAt = 0;

async function getToken(): Promise<string | null> {
  if (cachedToken && Date.now() - cachedAt < 50 * 60 * 1000) {
    return cachedToken;
  }

  const res = await fetch("/api/token");

  console.log("Token API status:", res.status);

  if (!res.ok) return null;

  const data = await res.json();

  console.log("Token received:", Boolean(data.token));

  cachedToken = data.token;
  cachedAt = Date.now();

  return cachedToken;
}

// Call this on logout so the next user does not reuse the old token
export function clearToken() {
  cachedToken = null;
  cachedAt = 0;
}

type ApiOptions = {
  method?: "GET" | "POST" | "PATCH" | "DELETE";
  body?: unknown;
  auth?: boolean;
};

export async function api<T = unknown>(
  path: string,
  { method = "GET", body, auth = true }: ApiOptions = {}
): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
  };

  if (auth) {
    const token = await getToken();
    if (token) headers.Authorization = `Bearer ${token}`;
  }

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
    cache: "no-store",
  });

  const data = await res.json().catch(() => ({}));

  if (!res.ok) {
    throw new Error(data.message || "Request failed");
  }

  return data as T;
}