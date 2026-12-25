import type { ProducerRecord } from "kafkajs";
import { kafka } from "../config/kafka.js";

export const producer = kafka.producer({
  allowAutoTopicCreation: false,
});

let isConnected = false;
let connecting: Promise<void> | null = null;

// Track Kafka connection state.
producer.on(producer.events.CONNECT, () => {
  isConnected = true;
  console.log("Kafka producer connected successfully");
});

producer.on(producer.events.DISCONNECT, () => {
  isConnected = false;
  console.log("Kafka producer disconnected");
});

// Connect only when required.
export const connectProducer = async (): Promise<void> => {
  if (isConnected) {
    return;
  }

  // Reuse an ongoing connection attempt.
  if (!connecting) {
    connecting = producer.connect().finally(() => {
      connecting = null;
    });
  }

  await connecting;

  isConnected = true;
};

// Publish a message using the existing connection.
export const publishMessage = async (
  record: ProducerRecord,
): Promise<void> => {
  await connectProducer();

  await producer.send({
    ...record,
    acks: -1,
  });
};

// Disconnect during application shutdown.
export const disconnectProducer = async (): Promise<void> => {
  if (connecting) {
    await connecting;
  }

  if (!isConnected) {
    return;
  }

  await producer.disconnect();
};