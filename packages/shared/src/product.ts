import { z } from 'zod';

export const productSchema = z.object({
  id: z.string().min(1),
  name: z.string().min(1).max(120),
  description: z.string().max(1000).default(''),
  priceCents: z.number().int().nonnegative(),
  stock: z.number().int().nonnegative(),
});
export type Product = z.infer<typeof productSchema>;

export const createProductSchema = productSchema.omit({ id: true });
export type CreateProductInput = z.input<typeof createProductSchema>;

/** Body of PATCH /products/:id: any of name, description, priceCents (same rules as productSchema); at least one; unknown keys refused. */
export const updateProductSchema = z
  .strictObject({
    name: productSchema.shape.name.optional(),
    description: z.string().max(1000).optional(),
    priceCents: productSchema.shape.priceCents.optional(),
  })
  .refine((v) => v.name !== undefined || v.description !== undefined || v.priceCents !== undefined, {
    message: 'At least one of name, description or priceCents is required',
  });
export type UpdateProductInput = z.infer<typeof updateProductSchema>;

/** Body of PATCH /products/:id/stock: a positive delta adds stock, a negative one removes it. */
export const adjustStockSchema = z.object({
  delta: z.number().int(),
});
export type AdjustStockInput = z.infer<typeof adjustStockSchema>;
