
import type { EachMessagePayload } from "kafkajs";

import { kafka } from "../../config/kafka.js";

// Create a separate analytics consumer.
export const analyticsConsumer = kafka.consumer({
  groupId: "product-analytics-test-group",
  allowAutoTopicCreation: false,
});

export const connectAnalyticsConsumer = async (): Promise<void> => {
  await analyticsConsumer.connect();

  console.log("Analytics consumer connected successfully");
};

export const subscribeToProductEvents = async (): Promise<void> => {
  await analyticsConsumer.subscribe({
    topic: "product.events",
    fromBeginning: true,
  });

  console.log("Analytics consumer subscribed to product.events");
};

export const startAnalyticsConsumer = async (): Promise<void> => {
  await analyticsConsumer.run({
    eachMessage: async ({
      topic,
      partition,
      message,
    }: EachMessagePayload) => {
      if (!message.value) {
        return;
      }

      const event = JSON.parse(message.value.toString());

      console.log("Analytics received event:", {
        topic,
        partition,
        offset: message.offset,
        key: message.key?.toString(),
        event,
      });
    },
  });
};

export const disconnectAnalyticsConsumer = async (): Promise<void> => {
  await analyticsConsumer.disconnect();

  console.log("Analytics consumer disconnected");
};
