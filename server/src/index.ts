import { Hono } from "hono";
import { cors } from "hono/cors";
import type { ApiResponse } from "shared/dist";
import authRoutes from "./routes/auth";
import {
  ensureDbConnection,
  closeDbConnection,
  database,
} from "./utils/database";

export const app = new Hono()

  .use(cors())

  .get("/", (c) => {
    return c.text("Hello Hono!");
  })

  .get("/hello", async (c) => {
    const data: ApiResponse = {
      message: "Hello BHVR!",
      success: true,
    };

    return c.json(data, { status: 200 });
  })

  .get("/health", async (c) => {
    const isDbHealthy = await database.healthCheck();
    const data = {
      message: "Health check",
      success: true,
      database: isDbHealthy ? "connected" : "disconnected",
      timestamp: new Date().toISOString(),
    };

    return c.json(data, isDbHealthy ? 200 : 503);
  })

  .route("/api/auth", authRoutes);

// Initialize database connection
async function startServer() {
  try {
    await ensureDbConnection();
    console.log("Database connected successfully");
  } catch (error) {
    console.error("Failed to connect to database:", error);
    console.log("Starting server without database connection...");
    // In development, we can continue without database
    if (process.env.NODE_ENV === "production") {
      process.exit(1);
    }
  }
}

// Graceful shutdown
process.on("SIGINT", async () => {
  console.log("Shutting down gracefully...");
  await closeDbConnection();
  process.exit(0);
});

process.on("SIGTERM", async () => {
  console.log("Shutting down gracefully...");
  await closeDbConnection();
  process.exit(0);
});

// Start the database connection
startServer();

export default app;
