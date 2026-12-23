
import type { RequestHandler } from "express";
import type { ZodType } from "zod";

type RequestTarget = "body" | "params";

export const validate = (
  schema: ZodType,
  target: RequestTarget = "body",
): RequestHandler => {
  return (req, res, next) => {
    const result = schema.safeParse(req[target]);

    if (!result.success) {
      res.status(400).json({
        success: false,
        message: "Validation failed",
        errors: result.error.flatten(),
      });
      return;
    }

    Object.assign(req, {
      [target]: result.data,
    });

    next();
  };
};
