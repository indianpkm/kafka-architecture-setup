import { randomUUID } from "node:crypto";
import type { PoolClient } from "pg";

import { pool } from "../../config/database.js";

// Data required to create an outbox event.
export interface CreateOutboxEventInput {
  eventType: string;
  aggregateType: string;
  aggregateId: string;
  payload: object;
}

// Represents an event retrieved from the outbox table.
export interface OutboxEvent {
  event_id: string;
  event_type: string;
  aggregate_type: string;
  aggregate_id: string;
  payload: unknown;
  attempts: number;
}

// Repository for outbox database operations.
export const outboxRepository = {
  // CREATE OUTBOX EVENT
  async create(
    client: PoolClient,
    input: CreateOutboxEventInput,
  ): Promise<void> {
    const query = `
      INSERT INTO app.outbox_events (
        event_id,
        event_type,
        aggregate_type,
        aggregate_id,
        payload
      )
      VALUES ($1, $2, $3, $4, $5)
    `;

    const values = [
      randomUUID(),
      input.eventType,
      input.aggregateType,
      input.aggregateId,
      JSON.stringify(input.payload),
    ];

    await client.query(query, values);
  },

  // CLAIM PENDING OUTBOX EVENTS
  async claimPending(
    workerId: string,
    batchSize: number,
  ): Promise<OutboxEvent[]> {
    const query = `
      WITH available_events AS (
        SELECT event_id
        FROM app.outbox_events
        WHERE
          (
            status = 'pending'
            AND available_at <= NOW()
          )
          OR
          (
            status = 'processing'
            AND locked_at < NOW() - INTERVAL '5 minutes'
          )
        ORDER BY created_at ASC
        LIMIT $1
        FOR UPDATE SKIP LOCKED
      )

      UPDATE app.outbox_events AS events
      SET
        status = 'processing',
        locked_at = NOW(),
        locked_by = $2,
        attempts = events.attempts + 1
      FROM available_events
      WHERE events.event_id = available_events.event_id

      RETURNING
        events.event_id,
        events.event_type,
        events.aggregate_type,
        events.aggregate_id,
        events.payload,
        events.attempts
    `;

    const result = await pool.query<OutboxEvent>(query, [batchSize, workerId]);

    return result.rows;
  },

  // MARK EVENT AS PUBLISHED
  async markPublished(eventId: string, workerId: string): Promise<boolean> {
    const query = `
      UPDATE app.outbox_events
      SET
        status = 'published',
        published_at = NOW(),
        locked_at = NULL,
        locked_by = NULL,
        last_error = NULL
      WHERE
        event_id = $1
        AND status = 'processing'
        AND locked_by = $2
    `;

    const result = await pool.query(query, [eventId, workerId]);

    return result.rowCount === 1;
  },

  // SCHEDULE EVENT RETRY
  async scheduleRetry(
    eventId: string,
    workerId: string,
    errorMessage: string,
    retryDelaySeconds: number,
  ): Promise<boolean> {
    const query = `
      UPDATE app.outbox_events
      SET
        status = 'pending',
        available_at = NOW() + ($4 * INTERVAL '1 second'),
        locked_at = NULL,
        locked_by = NULL,
        last_error = $3
      WHERE
        event_id = $1
        AND status = 'processing'
        AND locked_by = $2
    `;

    const result = await pool.query(query, [
      eventId,
      workerId,
      errorMessage,
      retryDelaySeconds,
    ]);

    return result.rowCount === 1;
  },
};
