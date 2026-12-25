
import {
  connectAnalyticsConsumer,
  disconnectAnalyticsConsumer,
  startAnalyticsConsumer,
  subscribeToProductEvents,
} from "./analytics-consumer.js";

const run = async (): Promise<void> => {
  try {
    await connectAnalyticsConsumer();

    await subscribeToProductEvents();

    await startAnalyticsConsumer();

    console.log("Analytics consumer is listening...");
  } catch (error) {
    console.error("Analytics consumer failed:", error);

    await disconnectAnalyticsConsumer().catch(console.error);

    process.exitCode = 1;
  }
};

process.once("SIGINT", () => {
  void disconnectAnalyticsConsumer().catch(console.error);
});

void run();
