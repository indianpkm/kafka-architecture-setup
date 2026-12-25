
import {
  connectConsumer,
  disconnectConsumer,
  startConsumer,
  subscribeToProductEvents,
} from "../consumer.js";

const run = async (): Promise<void> => {
  try {
    await connectConsumer();

    await subscribeToProductEvents();

    await startConsumer();

    console.log("Kafka consumer is listening for events...");
  } catch (error) {
    console.error("Kafka consumer failed:", error);

    await disconnectConsumer().catch((shutdownError) => {
      console.error("Consumer cleanup failed:", shutdownError);
    });

    process.exitCode = 1;
  }
};

process.once("SIGINT", () => {
  void disconnectConsumer().catch(console.error);
});

void run();
