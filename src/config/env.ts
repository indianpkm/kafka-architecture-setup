import "dotenv/config";

import { z } from "zod";

const envSchema = z.object({

  NODE_ENV: z
    .enum(["development", "production", "test"])
    .default("development"),

  PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(5000),

  DB_HOST: z.string().min(1),

  DB_PORT: z.coerce
    .number()
    .int()
    .min(1)
    .max(65535)
    .default(5432),

  DB_NAME: z.string().min(1),

  DB_USER: z.string().min(1),

  DB_PASSWORD: z.string().min(1),

  // Kafka configuration
  KAFKA_BROKERS: z.string().min(1).default("localhost:9092"),

  KAFKA_CLIENT_ID: z.string().min(1).default("ecommerce-api"),

});

const parsedEnv = envSchema.safeParse(process.env);

if (!parsedEnv.success) {

  console.error(
    "Invalid environment configuration:",
    z.treeifyError(parsedEnv.error)
  );

  process.exit(1);

}

export const env = parsedEnv.data;