import { pool } from "../../config/database.js";
import type { PoolClient } from "pg";

import { outboxRepository } from "../outbox/outbox.repository.js";

import type {
  Product,
  CreateProductInput,
  UpdateProductInput,
} from "./product.types.js";

export interface ProductPagination {
  page?: number;
  limit?: number;
}

export interface PaginatedProducts {
  data: Product[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// PostgreSQL error mapping

export class DatabaseError extends Error {
  constructor(
    message: string,
    public readonly statusCode: number = 500,
    public readonly code?: string,
  ) {
    super(message);
    this.name = "DatabaseError";
  }
}

function handleDatabaseError(error: unknown): never {
  const pgError = error as {
    code?: string;
    constraint?: string;
  };

  switch (pgError.code) {
    case "23505":
      throw new DatabaseError(
        "A record with this value already exists.",
        409,
        pgError.code,
      );

    case "23503":
      throw new DatabaseError(
        "Referenced record does not exist.",
        400,
        pgError.code,
      );

    case "23502":
      throw new DatabaseError(
        "A required database field is missing.",
        400,
        pgError.code,
      );

    case "23514":
      throw new DatabaseError(
        "Database constraint validation failed.",
        400,
        pgError.code,
      );

    case "22P02":
      throw new DatabaseError("Invalid input format.", 400, pgError.code);

    case "22001":
      throw new DatabaseError(
        "Input value exceeds the allowed length.",
        400,
        pgError.code,
      );

    default:
      console.error("PostgreSQL error:", error);

      throw new DatabaseError(
        "A database operation failed.",
        500,
        pgError.code,
      );
  }
}

export const productRepository = {
  // CREATE PRODUCT WITH OUTBOX TRANSACTION
  async create(input: CreateProductInput): Promise<Product> {
    let client: PoolClient | undefined;

    let product: Product;
    let transactionStarted = false;

    try {
      // 1. Get one dedicated PostgreSQL connection.
      client = await pool.connect();

      // 2. Start transaction.
      await client.query("BEGIN");

      transactionStarted = true;

      // 3. Insert product into PostgreSQL.
      const query = `
        INSERT INTO app.products (
          name,
          description,
          sku,
          price,
          stock
        )
        VALUES ($1, $2, $3, $4, $5)
        RETURNING *
      `;

      const values = [
        input.name,
        input.description ?? null,
        input.sku,
        input.price,
        input.stock ?? 0,
      ];

      const result = await client.query<Product>(query, values);

      product = result.rows[0];

      // 4. Store corresponding event in the outbox table.
      await outboxRepository.create(client, {
        eventType: "PRODUCT_CREATED",
        aggregateType: "product",
        aggregateId: product.id,
        payload: product,
      });

      // 5. Commit both database operations.
      await client.query("COMMIT");

      transactionStarted = false;
    } catch (error) {
      // 6. Roll back if the transaction is still active.
      if (client && transactionStarted) {
        try {
          await client.query("ROLLBACK");
        } catch (rollbackError) {
          console.error("Transaction rollback failed:", rollbackError);
        }
      }

      handleDatabaseError(error);
    } finally {
      // 7. Always release the connection back to the pool.
      client?.release();
    }
    
    return product;
  },

  // FIND ALL PRODUCTS WITH PAGINATION
  async findAll(options: ProductPagination = {}): Promise<PaginatedProducts> {
    try {
      const page = Math.max(1, Math.floor(options.page ?? 1));

      const limit = Math.min(100, Math.max(1, Math.floor(options.limit ?? 10)));

      const offset = (page - 1) * limit;

      const [productsResult, countResult] = await Promise.all([
        pool.query<Product>(
          `
            SELECT
              id,
              name,
              description,
              price,
              stock,
              created_at AS "createdAt",
              updated_at AS "updatedAt"
            FROM products
            ORDER BY created_at DESC
            LIMIT $1 OFFSET $2
          `,
          [limit, offset],
        ),

        pool.query<{ total: string }>(`SELECT COUNT(*) AS total FROM products`),
      ]);

      const total = Number(countResult.rows[0].total);

      return {
        data: productsResult.rows,
        pagination: {
          page,
          limit,
          total,
          totalPages: Math.ceil(total / limit),
        },
      };
    } catch (error) {
      handleDatabaseError(error);
    }
  },

  // FIND PRODUCT BY ID
  async findById(id: string): Promise<Product | null> {
    try {
      const result = await pool.query<Product>(
        `
          SELECT
            id,
            name,
            description,
            price,
            stock,
            created_at AS "createdAt",
            updated_at AS "updatedAt"
          FROM products
          WHERE id = $1
        `,
        [id],
      );

      return result.rows[0] ?? null;
    } catch (error) {
      handleDatabaseError(error);
    }
  },

  // UPDATE PRODUCT
  async update(id: string, input: UpdateProductInput): Promise<Product | null> {
    try {
      const allowedFields = [
        "name",
        "description",
        "sku",
        "price",
        "stock",
        "is_active",
      ] as const;

      const updates: string[] = [];
      const values: unknown[] = [];

      for (const field of allowedFields) {
        if (input[field] !== undefined) {
          values.push(input[field]);
          updates.push(`${field} = $${values.length}`);
        }
      }

      // Nothing to update
      if (updates.length === 0) {
        return this.findById(id);
      }

      // Add updated_at
      updates.push("updated_at = NOW()");

      // Add product ID as the final parameter
      values.push(id);

      const query = `
        UPDATE products
        SET ${updates.join(", ")}
        WHERE id = $${values.length}
        RETURNING
          id,
          name,
          description,
          price,
          stock,
          created_at AS "createdAt",
          updated_at AS "updatedAt"
      `;

      const result = await pool.query<Product>(query, values);

      return result.rows[0] ?? null;
    } catch (error) {
      handleDatabaseError(error);
    }
  },

  // DELETE PRODUCT
  async delete(id: string): Promise<boolean> {
    try {
      const result = await pool.query(
        `
          DELETE FROM products
          WHERE id = $1
        `,
        [id],
      );

      return (result.rowCount ?? 0) > 0;
    } catch (error) {
      handleDatabaseError(error);
    }
  },
};
