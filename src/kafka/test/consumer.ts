import type { EachMessagePayload } from "kafkajs";
import { kafka } from "../../config/kafka.js";

// 1. Create one reusable Kafka consumer.
export const consumer = kafka.consumer({
  groupId: "product-events-test-group",
  allowAutoTopicCreation: false,
});

// 2. Connect the consumer to Kafka.
export const connectConsumer = async (): Promise<void> => {
  await consumer.connect();

  console.log("Kafka consumer connected successfully");
};

// 3. Subscribe to the product.events topic.
export const subscribeToProductEvents = async (): Promise<void> => {
  await consumer.subscribe({
    topic: "product.events",
    fromBeginning: true,
  });

  console.log("Subscribed to product.events");
};

// 4. Start consuming messages.
export const startConsumer = async (): Promise<void> => {
  await consumer.run({
    eachMessage: async ({
      topic,
      partition,
      message,
    }: EachMessagePayload) => {
      if (!message.value) {
        return;
      }

      const event = JSON.parse(message.value.toString());

      console.log("Received Kafka event:", {
        topic,
        partition,
        offset: message.offset,
        key: message.key?.toString(),
        event,
      });
    },
  });
};

// 5. Disconnect the consumer.
export const disconnectConsumer = async (): Promise<void> => {
  await consumer.disconnect();

  console.log("Kafka consumer disconnected successfully");
};
