
import { productRepository } from "./product.repository.js";

import type {
  Product,
  CreateProductInput,
  UpdateProductInput,
} from "./product.types.js";

import type {
  ProductPagination,
  PaginatedProducts,
} from "./product.repository.js";

// PRODUCT NOT FOUND ERROR
export class ProductNotFoundError extends Error {
  constructor(message = "Product not found") {
    super(message);
    this.name = "ProductNotFoundError";
  }
}

export const productService = {
  // CREATE PRODUCT
  async create(input: CreateProductInput): Promise<Product> {
    return productRepository.create(input);
  },

  // FIND ALL PRODUCTS
  async findAll(
    options: ProductPagination = {},
  ): Promise<PaginatedProducts> {
    return productRepository.findAll(options);
  },

  // FIND PRODUCT BY ID
  async findById(id: string): Promise<Product> {
    const product = await productRepository.findById(id);

    if (!product) {
      throw new ProductNotFoundError();
    }

    return product;
  },

  // UPDATE PRODUCT
  async update(
    id: string,
    input: UpdateProductInput,
  ): Promise<Product> {
    const product = await productRepository.update(id, input);

    if (!product) {
      throw new ProductNotFoundError();
    }

    return product;
  },

  // DELETE PRODUCT
  async delete(id: string): Promise<void> {
    const deleted = await productRepository.delete(id);

    if (!deleted) {
      throw new ProductNotFoundError();
    }
  },
};
