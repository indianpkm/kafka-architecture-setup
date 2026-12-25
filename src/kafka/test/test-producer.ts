import {
  connectProducer,
  disconnectProducer,
  publishMessage,
} from "../producer.js";


const testProductEvent = {
    event: "PRODUCT_CREATED",
    productId: "product-101",
    name: "Laptop",
    price: 50000,
    occurredAt: new Date().toISOString(),
};

const run = async (): Promise<void> => {
    await connectProducer()
  try {
    await publishMessage({
      topic: "product.events",

      messages: [
        {
          key: testProductEvent.productId,
          value: JSON.stringify(testProductEvent),
        },
      ],
    });

    console.log("Product event published successfully");
    console.log(testProductEvent);
  } catch (error) {
    console.error("Failed to publish product event:", error);
    process.exitCode = 1;
  } finally {
    await disconnectProducer()
  }
};

void run();
