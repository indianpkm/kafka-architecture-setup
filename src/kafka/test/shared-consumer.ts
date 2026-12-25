
import type { EachMessagePayload } from "kafkajs";

import { kafka } from "../../config/kafka.js";

export const sharedConsumer = kafka.consumer({
  groupId: "product-shared-test-group",
  allowAutoTopicCreation: false,
});

export const runSharedConsumer = async (
  consumerName: string,
): Promise<void> => {
  await sharedConsumer.connect();

  await sharedConsumer.subscribe({
    topic: "product.events",
    fromBeginning: true,
  });

  console.log(`${consumerName} connected`);

  await sharedConsumer.run({
    eachMessage: async ({
      partition,
      message,
    }: EachMessagePayload) => {
      console.log(`${consumerName} received:`, {
        partition,
        offset: message.offset,
        key: message.key?.toString(),
        value: message.value?.toString(),
      });
    },
  });
};

export const disconnectSharedConsumer = async (): Promise<void> => {
  await sharedConsumer.disconnect();
};
