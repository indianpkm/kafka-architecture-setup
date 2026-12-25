
import { randomUUID } from "node:crypto";

import { publishMessage } from "../../kafka/producer.js";
import { outboxRepository } from "./outbox.repository.js";

// Unique identity for this publisher process.
const workerId = randomUUID();

// Maximum events claimed in one batch.
const BATCH_SIZE = 10;

// Calculate retry delay using exponential backoff.
function getRetryDelay(attempts: number): number {
  const delay = 5 * 2 ** (attempts - 1);

  // Maximum retry delay: 5 minutes.
  return Math.min(delay, 300);
}

// Publish one batch of pending events.
export async function publishPendingEvents(): Promise<void> {
  // 1. Claim pending events from PostgreSQL.
  const events = await outboxRepository.claimPending(
    workerId,
    BATCH_SIZE,
  );

  if (events.length === 0) {
    return;
  }

  console.log(`Claimed ${events.length} outbox event(s)`);

  // 2. Process each event.
  for (const event of events) {
    try {
      // 3. Publish event to Kafka.
      await publishMessage({
        topic: "product.events",
        messages: [
          {
            key: event.aggregate_id,
            value: JSON.stringify({
              eventId: event.event_id,
              eventType: event.event_type,
              aggregateType: event.aggregate_type,
              aggregateId: event.aggregate_id,
              data: event.payload,
            }),
            headers: {
              eventId: event.event_id,
              eventType: event.event_type,
            },
          },
        ],
      });

      // 4. Mark event as published after Kafka succeeds.
      const marked = await outboxRepository.markPublished(
        event.event_id,
        workerId,
      );

      if (!marked) {
        console.error(
          `Event ${event.event_id} was published, but its database status was not updated. Ownership may have changed.`,
        );

        continue;
      }

      console.log(
        `Outbox event published successfully: ${event.event_id}`,
      );
    } catch (error) {
      // 5. Calculate retry delay.
      const retryDelay = getRetryDelay(event.attempts);

      const errorMessage =
        error instanceof Error ? error.message : String(error);

      console.error(
        `Failed to publish event ${event.event_id}:`,
        errorMessage,
      );

      // 6. Return event to pending state for retry.
      try {
        const scheduled = await outboxRepository.scheduleRetry(
          event.event_id,
          workerId,
          errorMessage,
          retryDelay,
        );

        if (scheduled) {
          console.log(
            `Retry scheduled for event ${event.event_id} in ${retryDelay} seconds`,
          );
        } else {
          console.warn(
            `Could not schedule retry for event ${event.event_id}: ownership may have changed.`,
          );
        }
      } catch (retryError) {
        console.error(
          `Could not update retry status for event ${event.event_id}:`,
          retryError,
        );
      }
    }
  }
}
