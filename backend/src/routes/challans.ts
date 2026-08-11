import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { asyncHandler, validate } from '../utils';
import { authenticateToken } from '../middleware/auth';
import { z } from 'zod';

const prisma = new PrismaClient();
const router = Router();

const challanSchema = z.object({
  body: z.object({
    customerId: z.string().min(1),
    status: z.enum(['DRAFT', 'CONFIRMED']).optional(),
    items: z.array(
      z.object({
        productId: z.string().min(1),
        quantity: z.number().int().positive(),
      })
    ),
  }),
});

router.use(authenticateToken);

router.get('/', asyncHandler(async (req, res) => {
  const challans = await prisma.challan.findMany({ include: { customer: true, items: true } });
  res.json(challans);
}));

router.post('/', validate(challanSchema), asyncHandler(async (req, res) => {
  const { customerId, status = 'DRAFT', items } = req.body;
  const customer = await prisma.customer.findUnique({ where: { id: customerId } });
  if (!customer) return res.status(404).json({ error: 'Customer not found' });

  const challanNumber = `CH-${Date.now()}`;
  let totalAmount = 0;

  const preparedItems = await Promise.all(items.map(async (item: any) => {
    const product = await prisma.product.findUnique({ where: { id: item.productId } });
    if (!product) throw { status: 404, message: 'Product not found' };
    const lineTotal = product.price * item.quantity;
    totalAmount += lineTotal;
    return {
      productId: item.productId,
      quantity: item.quantity,
      unitPrice: product.price,
      total: lineTotal,
      productSnapshot: JSON.stringify({
        name: product.name,
        sku: product.sku,
        category: product.category,
        price: product.price,
      }),
    };
  }));

  if (status === 'CONFIRMED') {
    for (const item of items) {
      const product = await prisma.product.findUnique({ where: { id: item.productId } });
      if (!product) throw { status: 404, message: 'Product not found' };
      if (product.stock - item.quantity < 0) {
        return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
      }
      await prisma.product.update({ where: { id: item.productId }, data: { stock: product.stock - item.quantity } });
      await prisma.inventoryMovement.create({ data: { productId: item.productId, type: 'OUT', quantity: item.quantity, note: `Challan ${challanNumber}` } });
    }
  }

  const challan = await prisma.challan.create({
    data: {
      challanNumber,
      customerId,
      status,
      totalAmount,
      items: {
        create: preparedItems,
      },
    },
    include: { items: true },
  });

  res.status(201).json(challan);
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const challan = await prisma.challan.findUnique({ where: { id: req.params.id }, include: { customer: true, items: true } });
  if (!challan) return res.status(404).json({ error: 'Challan not found' });
  res.json(challan);
}));

router.post('/:id/confirm', asyncHandler(async (req, res) => {
  const challan = await prisma.challan.findUnique({ where: { id: req.params.id }, include: { items: true } });
  if (!challan) return res.status(404).json({ error: 'Challan not found' });
  if (challan.status !== ChallanStatus.DRAFT) return res.status(400).json({ error: 'Only draft challans can be confirmed' });

  for (const item of challan.items) {
    const product = await prisma.product.findUnique({ where: { id: item.productId } });
    if (!product) return res.status(404).json({ error: 'Product not found' });
    if (product.stock - item.quantity < 0) {
      return res.status(400).json({ error: `Insufficient stock for ${product.name}` });
    }
    await prisma.product.update({ where: { id: item.productId }, data: { stock: product.stock - item.quantity } });
    await prisma.inventoryMovement.create({ data: { productId: item.productId, type: 'OUT', quantity: item.quantity, note: `Challan ${challan.challanNumber}` } });
  }

  const updated = await prisma.challan.update({ where: { id: req.params.id }, data: { status: ChallanStatus.CONFIRMED } });
  res.json(updated);
}));

export default router;
