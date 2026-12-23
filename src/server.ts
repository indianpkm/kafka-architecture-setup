import app from "./app.js";

import { env } from "./config/env.js";

import { pool } from "./config/database.js";

const startServer = async (): Promise<void> => {

  try {

    // Verify database connectivity before starting API

    await pool.query("SELECT 1");

    console.log("PostgreSQL connected successfully");

    // Start HTTP server

    const server = app.listen(env.PORT, () => {

      console.log(
        `Server running at http://localhost:${env.PORT}`
      );

    });

    // Graceful shutdown

    const shutdown = (signal: string): void => {

      console.log(`${signal} received. Shutting down...`);

      server.close(async (error) => {

        try {

          await pool.end();

          console.log("PostgreSQL pool closed");

          process.exit(error ? 1 : 0);

        } catch (shutdownError) {

          console.error(
            "Shutdown failed:",
            shutdownError
          );

          process.exit(1);

        }

      });

    };

    process.once("SIGINT", () => shutdown("SIGINT"));

    process.once("SIGTERM", () => shutdown("SIGTERM"));

  } catch (error) {

    console.error("Application startup failed:", error);

    await pool.end();

    process.exit(1);

  }

};

void startServer();