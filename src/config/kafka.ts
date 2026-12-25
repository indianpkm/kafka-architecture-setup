
import { Kafka } from "kafkajs";

import { env } from "./env.js";

// Create a Kafka client instance.
// This configures how our application communicates with Kafka.
// It does not connect to the broker yet.
export const kafka = new Kafka({
  // Identifies this application to Kafka.
  clientId: env.KAFKA_CLIENT_ID,

  // KafkaJS expects an array of broker addresses.
  // Supports one or multiple comma-separated addresses.
  brokers: env.KAFKA_BROKERS.split(",").map((broker) =>
    broker.trim(),
  ),

  // Connection establishment timeout: 5 seconds.
  connectionTimeout: 5000,

  // Kafka request response timeout: 30 seconds.
  requestTimeout: 30000,

  // Retry configuration for transient failures.
  retry: {
    initialRetryTime: 300,
    retries: 5,
  },
});
