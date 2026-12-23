
import { z } from "zod";

// Reusable field validations
const productNameSchema = z
  .string()
  .trim()
  .min(3, "Product name must contain at least 3 characters")
  .max(150, "Product name cannot exceed 150 characters");

const productDescriptionSchema = z
  .string()
  .trim()
  .max(2000, "Description cannot exceed 2000 characters")
  .nullable();

const productSkuSchema = z
  .string()
  .trim()
  .min(3, "SKU must contain at least 3 characters")
  .max(50, "SKU cannot exceed 50 characters")
  .regex(
    /^[A-Za-z0-9_-]+$/,
    "SKU can only contain letters, numbers, hyphens and underscores"
  );

const productPriceSchema = z
  .string()
  .trim()
  .regex(
    /^(0|[1-9]\d{0,9})(\.\d{1,2})?$/,
    "Price must be a valid non-negative decimal with up to 2 decimal places"
  );

const productStockSchema = z
  .number()
  .int("Stock must be an integer")
  .min(0, "Stock cannot be negative")
  .max(2147483647, "Stock exceeds the supported range");

// Create product validation
export const createProductSchema = z
  .object({
    name: productNameSchema,

    description: productDescriptionSchema.optional(),

    sku: productSkuSchema,

    price: productPriceSchema,

    stock: productStockSchema.optional(),
  })
  .strict();

// Update product validation
export const updateProductSchema = z
  .object({
    name: productNameSchema.optional(),

    description: productDescriptionSchema.optional(),

    sku: productSkuSchema.optional(),

    price: productPriceSchema.optional(),

    stock: productStockSchema.optional(),

    is_active: z.boolean().optional(),
  })
  .strict()
  .refine(
    (data) => Object.keys(data).length > 0,
    {
      message: "At least one field must be provided for update",
    }
  );

// Product ID validation
export const productIdSchema = z
  .string()
  .regex(/^[1-9]\d*$/, "Invalid product ID");

export const productParamsSchema = z
  .object({
    id: productIdSchema,
  })
  .strict();

// Type inference from Zod schemas
export type CreateProductRequest = z.infer<
  typeof createProductSchema
>;

export type UpdateProductRequest = z.infer<
  typeof updateProductSchema
>;
