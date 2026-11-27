export { cn } from "cn"
export const getErrorMessage = (e: unknown, fallback = "Something went wrong") =>
  e instanceof Error ? e.message : fallback;