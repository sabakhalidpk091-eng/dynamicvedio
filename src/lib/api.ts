const rawBaseUrl = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000"

export const API_BASE_URL = rawBaseUrl.replace(/\/+$/, "")

export async function apiRequest<T = any>(path: string, init?: RequestInit): Promise<T> {
  try {
    const response = await fetch(`${API_BASE_URL}${path}`, init)
    const payload = await response.json().catch(() => null)

    if (!response.ok) {
      const message =
        payload && typeof payload === "object" && "message" in payload
          ? String((payload as { message?: unknown }).message || "Request failed.")
          : `API request failed with status ${response.status}`

      throw new Error(message)
    }

    return payload as T
  } catch (err) {
    console.error("API Request Error:", err)
    throw err
  }
}

export function unwrapApiData<T>(payload: any, fallback: T): T {
  if (payload && typeof payload === "object") {
    if ("data" in payload) {
      return payload.data as T
    }

    if ("results" in payload) {
      return payload.results as T
    }
  }

  return (payload as T) ?? fallback
}
