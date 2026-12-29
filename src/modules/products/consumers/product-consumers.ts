import type { Product } from "../product.types.js";
import { createEventConsumer } from "../../../kafka/consumer.factory.js";
import { emailService } from "../integrations/email.service.js";
import { searchService } from "../integrations/search.service.js";
import { analyticsService } from "../integrations/analytics.service.js";

// All three consumers use the same event structure,
// but each has its own independent Kafka consumer group.

const emailConsumer = createEventConsumer<Product>({
  serviceName: "Email Service",
  groupId: "product-email-service",
  topic: "product.events",

  handler: async (event) => {
    if (event.eventType !== "PRODUCT_CREATED") return;

    await emailService.sendProductCreatedEmail(event.data.name);
  },
});

const searchConsumer = createEventConsumer<Product>({
  serviceName: "Search Service",
  groupId: "product-search-service",
  topic: "product.events",

  handler: async (event) => {
    if (event.eventType !== "PRODUCT_CREATED") return;

    await searchService.indexProduct(event.data.name);
  },
});

const analyticsConsumer = createEventConsumer<Product>({
  serviceName: "Analytics Service",
  groupId: "product-analytics-service",
  topic: "product.events",

  handler: async (event) => {
    if (event.eventType !== "PRODUCT_CREATED") return;

    await analyticsService.recordProductCreated(event.data.name);
  },
});

// Central registry: add future consumers here.
const productConsumers = [
  emailConsumer,
  searchConsumer,
  analyticsConsumer,
];

// Start all consumers concurrently.
export async function startProductConsumers(): Promise<void> {
  const results = await Promise.allSettled(
    productConsumers.map((consumer) => consumer.start()),
  );

  const failures = results.filter(
    (result) => result.status === "rejected",
  );

  if (failures.length > 0) {
    console.error(
      `${failures.length} product consumer(s) failed to start`,
      failures,
    );
  }
}

// Stop all consumers concurrently.
export async function stopProductConsumers(): Promise<void> {
  await Promise.all(
    productConsumers.map((consumer) => consumer.stop()),
  );
}