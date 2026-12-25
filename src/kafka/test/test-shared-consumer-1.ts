import {
  runSharedConsumer,
  disconnectSharedConsumer,
} from "./shared-consumer.js";

process.once("SIGINT", () => {
  void disconnectSharedConsumer().catch(console.error);
});

void runSharedConsumer("Consumer 1");