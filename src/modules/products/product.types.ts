
/**
 * Represents a product retrieved from PostgreSQL.
 *
 * Important:
 * - BIGINT is represented as string.
 * - NUMERIC is represented as string.
 * - TIMESTAMPTZ is represented as Date.
 */
export interface Product {
  id: string;

  name: string;

  description: string | null;

  sku: string;

  price: string;

  stock: number;

  is_active: boolean;

  created_at: Date;

  updated_at: Date;
}

/**
 * Data required when creating a product.
 *
 * id, created_at and updated_at are generated
 * by PostgreSQL, so clients must not provide them.
 */
export interface CreateProductInput {
  name: string;

  description?: string | null;

  sku: string;

  price: string;

  stock?: number;
}

/**
 * Data accepted when updating a product.
 *
 * Every property is optional because PATCH
 * allows partial updates.
 */
export interface UpdateProductInput {
  name?: string;

  description?: string | null;

  sku?: string;

  price?: string;

  stock?: number;

  is_active?: boolean;
}
