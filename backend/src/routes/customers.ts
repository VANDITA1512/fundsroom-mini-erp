import { Router } from 'express';
import { PrismaClient } from '@prisma/client';
import { asyncHandler, validate } from '../utils';
import { authenticateToken } from '../middleware/auth';
import { z } from 'zod';

const prisma = new PrismaClient();
const router = Router();

const customerSchema = z.object({
  body: z.object({
    name: z.string().min(1),
    mobile: z.string().min(6),
    email: z.string().email(),
    business: z.string().optional(),
    gst: z.string().optional(),
    type: z.string().optional(),
    address: z.string().optional(),
    status: z.string().optional(),
    followUpDate: z.string().optional(),
    notes: z.string().optional(),
  }),
});

router.use(authenticateToken);

router.get('/', asyncHandler(async (req, res) => {
  const customers = await prisma.customer.findMany({ take: 100 });
  res.json(customers);
}));

router.post('/', validate(customerSchema), asyncHandler(async (req, res) => {
  const customer = await prisma.customer.create({ data: req.body });
  res.status(201).json(customer);
}));

router.get('/:id', asyncHandler(async (req, res) => {
  const customer = await prisma.customer.findUnique({ where: { id: req.params.id } });
  if (!customer) return res.status(404).json({ error: 'Customer not found' });
  res.json(customer);
}));

router.put('/:id', validate(customerSchema), asyncHandler(async (req, res) => {
  const customer = await prisma.customer.update({ where: { id: req.params.id }, data: req.body });
  res.json(customer);
}));

export default router;
