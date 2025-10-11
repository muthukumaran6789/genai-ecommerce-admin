// Centralized API base URL. Reads from Vite env VITE_API_BASE_URL with a safe fallback.
// Using a safe any-cast to avoid TypeScript errors if vite's env typing isn't available.
const viteEnv = (import.meta as any).env
export const API_BASE = (viteEnv?.VITE_API_BASE_URL ?? 'http://localhost:3000') as string
