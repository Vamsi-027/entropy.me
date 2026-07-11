import Supermemory from "supermemory";

// Initialize the local Supermemory client.
// In a hackathon local environment, we point directly to localhost:6767.
export const supermemory = new Supermemory({
  apiKey: process.env.SUPERMEMORY_API_KEY || "sm_local_dev_key",
  baseURL: process.env.SUPERMEMORY_API_URL || process.env.SUPERMEMORY_BASE_URL || "http://127.0.0.1:6767",
});
