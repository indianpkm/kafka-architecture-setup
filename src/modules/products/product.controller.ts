
import type { RequestHandler } from "express";

import { productService } from "./product.service.js";

import {
  createProductSchema,
  updateProductSchema,
  productParamsSchema,
} from "./product.validation.js";

import { z } from "zod";

// Pagination query validation
const productQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
}).passthrough();

export const productController = {
  // CREATE PRODUCT
  createProduct: (async (req, res, next) => {
    try {
      const input = createProductSchema.parse(req.body);

      const product = await productService.create(input);

      res.status(201).json({
        success: true,
        message: "Product created successfully",
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }) as RequestHandler,

  // GET ALL PRODUCTS
  getProducts: (async (req, res, next) => {
    try {
      const query = productQuerySchema.safeParse(req.query);

      if (!query.success) {
        res.status(400).json({
          success: false,
          message: "Invalid pagination parameters",
          errors: query.error.flatten(),
        });
        return;
      }

      const products = await productService.findAll(query.data);

      res.status(200).json({
        success: true,
        message: "Products fetched successfully",
        ...products,
      });
    } catch (error) {
      next(error);
    }
  }) as RequestHandler,

  // GET PRODUCT BY ID
  getProductById: (async (req, res, next) => {
    try {
      const { id } = productParamsSchema.parse(req.params);

      const product = await productService.findById(id);

      res.status(200).json({
        success: true,
        message: "Product fetched successfully",
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }) as RequestHandler,

  // UPDATE PRODUCT
  updateProduct: (async (req, res, next) => {
    try {
      const { id } = productParamsSchema.parse(req.params);

      const input = updateProductSchema.parse(req.body);

      const product = await productService.update(id, input);

      res.status(200).json({
        success: true,
        message: "Product updated successfully",
        data: product,
      });
    } catch (error) {
      next(error);
    }
  }) as RequestHandler,

  // DELETE PRODUCT
  deleteProduct: (async (req, res, next) => {
    try {
      const { id } = productParamsSchema.parse(req.params);

      await productService.delete(id);

      res.status(204).send();
    } catch (error) {
      next(error);
    }
  }) as RequestHandler,
};
