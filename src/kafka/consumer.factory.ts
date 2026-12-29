import type {
  Consumer,
  EachMessagePayload,
} from "kafkajs";

import { kafka } from "../config/kafka.js";

export interface KafkaEvent<T> {
  eventId: string;
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  data: T;
}

interface CreateEventConsumerOptions<T> {
  serviceName: string;
  groupId: string;
  topic: string;
  handler: (
    event: KafkaEvent<T>,
    payload: EachMessagePayload,
  ) => Promise<void>;
}

export function createEventConsumer<T>({
  serviceName,
  groupId,
  topic,
  handler,
}: CreateEventConsumerOptions<T>) {
  const consumer: Consumer = kafka.consumer({
    groupId,
    allowAutoTopicCreation: false,
  });

  let isConnected = false;

  return {
    async start(): Promise<void> {
      await consumer.connect();
      isConnected = true;

      console.log(`[${serviceName}] Connected to Kafka`);

      await consumer.subscribe({
        topic,
        fromBeginning: true,
      });

      console.log(`[${serviceName}] Subscribed to ${topic}`);

      await consumer.run({
        eachMessage: async (payload: EachMessagePayload) => {
          const { message, partition } = payload;
          const offset = message.offset;

          if (!message.value) {
            console.warn(`[${serviceName}] Empty message skipped`);
            return;
          }

          let event: KafkaEvent<T>;

          try {
            event = JSON.parse(
              message.value.toString(),
            ) as KafkaEvent<T>;
          } catch {
            console.error(
              `[${serviceName}] Invalid JSON message skipped`,
              { partition, offset },
            );
            return;
          }

          try {
            await handler(event, payload);
          } catch (error) {
            console.error(
              `[${serviceName}] Failed to process event ${event.eventId}:`,
              error,
            );

            // Re-throw so KafkaJS knows processing failed.
            throw error;
          }
        },
      });
    },

    async stop(): Promise<void> {
      if (!isConnected) {
        return;
      }

      await consumer.disconnect();
      isConnected = false;

      console.log(`[${serviceName}] Disconnected from Kafka`);
    },
  };
}