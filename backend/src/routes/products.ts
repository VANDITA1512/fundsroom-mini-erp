import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { asyncHandler, validate } from '../utils';
import { authenticateToken } from '../middleware/auth';
import { z } from 'zod';

const prisma = new PrismaClient();
const router = Router();

const productSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    sku: z.string().min(1),
    category: z.string().optional(),
    price: z.number().positive(),
    stock: z.number().int().nonnegative(),
    minStock: z.number().int().nonnegative(),
    warehouse: z.string().optional(),
  }),
});

router.use(authenticateToken);

router.get('/', asyncHandler(async (req, res) => {
  const products = await prisma.product.findMany({ take: 100 });
  res.json(products);
}));

router.post('/', validate(productSchema), asyncHandler(async (req, res) => {
  const product = await prisma.product.create({ data: req.body });
  res.status(201).json(product);
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!product) return res.status(404).json({ error: 'Product not found' });
  res.json(product);
}));

router.put('/:id', validate(productSchema), asyncHandler(async (req, res) => {
  const product = await prisma.product.update({ where: { id: req.params.id }, data: req.body });
  res.json(product);
}));

router.post('/:id/movement', zodMiddleware(z.object({ body: z.object({ type: z.enum(['IN', 'OUT']), quantity: z.number().int().positive(), note: z.string().optional() }) })), asyncHandler(async (req, res) => {
  const product = await prisma.product.findUnique({ where: { id: req.params.id } });
  if (!product) return res.status(404).json({ error: 'Product not found' });

  if (req.body.type === 'OUT' && product.stock - req.body.quantity < 0) {
    return res.status(400).json({ error: 'Insufficient stock' });
  }

  const newStock = req.body.type === 'IN' ? product.stock + req.body.quantity : product.stock - req.body.quantity;
  await prisma.product.update({ where: { id: req.params.id }, data: { stock: newStock } });
  const movement = await prisma.inventoryMovement.create({ data: { productId: req.params.id, type: req.body.type, quantity: req.body.quantity, note: req.body.note } });
  res.status(201).json(movement);
}));

export default router;

function zodMiddleware(schema: z.ZodSchema<any>) {
  return (req: any, res: any, next: any) => {
    try {
      schema.parse({ body: req.body, params: req.params, query: req.query });
      next();
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ errors: error.errors });
      }
      next(error);
    }
  };
}
