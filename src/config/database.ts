import { Pool } from "pg";

import { env } from "./env.js";

export const pool = new Pool({

  host: env.DB_HOST,

  port: env.DB_PORT,

  database: env.DB_NAME,

  user: env.DB_USER,

  password: env.DB_PASSWORD,

  max: 10,

  idleTimeoutMillis: 30_000,

  connectionTimeoutMillis: 5_000,

  application_name: "ecommerce-api",

});

// Handle unexpected idle connection errors

pool.on("error", (error: Error) => {

  console.error(
    "Unexpected PostgreSQL pool error:",
    error
  );

});