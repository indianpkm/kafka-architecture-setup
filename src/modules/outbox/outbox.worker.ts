
import { publishPendingEvents } from "./outbox.publisher.js";

// Poll PostgreSQL every 5 seconds.
const POLL_INTERVAL_MS = 5_000;

let pollingTimer: ReturnType<typeof setInterval> | undefined;

let isPolling = false;

// Execute one polling cycle.
async function runPublisher(): Promise<void> {
  // Prevent overlapping polling cycles.
  if (isPolling) {
    return;
  }

  isPolling = true;

  try {
    await publishPendingEvents();
  } catch (error) {
    // Handles errors outside individual event publishing,
    // such as PostgreSQL connection failures.
    console.error("Outbox publisher polling failed:", error);
  } finally {
    isPolling = false;
  }
}

// Start background polling.
export function startOutboxWorker(): void {
  if (pollingTimer) {
    console.log("Outbox worker is already running.");
    return;
  }

  console.log("Starting outbox worker...");

  // Run immediately instead of waiting 5 seconds.
  void runPublisher();

  // Continue polling every 5 seconds.
  pollingTimer = setInterval(() => {
    void runPublisher();
  }, POLL_INTERVAL_MS);
}

// Stop background polling.
export function stopOutboxWorker(): void {
  if (!pollingTimer) {
    return;
  }

  clearInterval(pollingTimer);
  pollingTimer = undefined;

  console.log("Outbox worker stopped.");
}
