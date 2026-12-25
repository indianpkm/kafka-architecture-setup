
import app from "./app.js";
import { env } from "./config/env.js";
import { pool } from "./config/database.js";

import {
  connectProducer,
  disconnectProducer,
} from "./kafka/producer.js";

import {
  startOutboxWorker,
  stopOutboxWorker,
} from "./modules/outbox/outbox.worker.js";

import type { Server } from "node:http";

let server: Server | undefined;
let producerConnected = false;
let isShuttingDown = false;

async function startServer(): Promise<void> {
  try {
    // 1. Verify PostgreSQL connection.
    await pool.query("SELECT 1");
    console.log("PostgreSQL connected successfully");

    // 2. Start Express independently of Kafka.
    server = app.listen(env.PORT, () => {
      console.log(`Server running on http://localhost:${env.PORT}`);
    });

    // 3. Start background outbox worker.
    startOutboxWorker();
  } catch (error) {
    console.error("Application startup failed:", error);

    stopOutboxWorker();

    await pool.end();
    process.exitCode = 1;
  }
}

// Graceful shutdown.
async function shutdown(signal: string): Promise<void> {
  if (isShuttingDown) {
    return;
  }

  isShuttingDown = true;

  console.log(`${signal} received. Shutting down gracefully...`);

  // 1. Stop accepting new background polling cycles.
  stopOutboxWorker();

  try {
    // 2. Close HTTP server and wait for active requests.
    if (server) {
      await new Promise<void>((resolve, reject) => {
        server!.close((error) => {
          if (error) {
            reject(error);
          } else {
            resolve();
          }
        });
      });
    }

    console.log("HTTP server closed");

    // 3. Disconnect Kafka producer.
    if (producerConnected) {
      await disconnectProducer();
      producerConnected = false;
    }

    // 4. Close PostgreSQL pool.
    await pool.end();

    console.log("Application shutdown completed");
  } catch (error) {
    console.error("Error during application shutdown:", error);
    process.exitCode = 1;
  }
}

// Handle termination signals.
process.once("SIGINT", () => {
  void shutdown("SIGINT");
});

process.once("SIGTERM", () => {
  void shutdown("SIGTERM");
});

// Start application.
void startServer();
