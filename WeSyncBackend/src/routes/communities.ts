import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { validateBody } from '../utils/validation';
import {
  AuthRequest,
  authenticate,
  requireCommunityMember,
  requireCommunityAdmin,
} from '../middleware/auth';

const router = Router();

const createCommunitySchema = z.object({
  name: z.string().min(2).max(100),
  description: z.string().max(500).optional(),
  color: z.string().regex(/^#[0-9A-Fa-f]{6}$/).optional(),
  icon: z.string().max(50).optional(),
});

const updateCommunitySchema = createCommunitySchema.partial();

router.use(authenticate);

router.get('/', async (req: AuthRequest, res: Response) => {
  const communities = await prisma.community.findMany({
    where: {
      OR: [
        { ownerId: req.userId! },
        { members: { some: { userId: req.userId! } } },
      ],
    },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      _count: {
        select: {
          members: true,
          tasks: { where: { archived: false } },
        },
      },
    },
    orderBy: { updatedAt: 'desc' },
  });

  res.json({ communities });
});

router.post('/', validateBody(createCommunitySchema), async (req: AuthRequest, res) => {
  const { name, description, color, icon } = req.body;

  const community = await prisma.community.create({
    data: {
      name,
      description,
      color,
      icon,
      ownerId: req.userId!,
      members: {
        create: { userId: req.userId!, role: 'admin' },
      },
    },
    include: {
      owner: { select: { id: true, name: true, email: true } },
      _count: {
        select: {
          members: true,
          tasks: { where: { archived: false } },
        },
      },
    },
  });

  res.status(201).json({ community });
});

router.get(
  '/:id',
  requireCommunityMember,
  async (req: AuthRequest, res: Response) => {
    const community = await prisma.community.findUnique({
      where: { id: req.params.id },
      include: {
        owner: { select: { id: true, name: true, email: true } },
        members: {
          include: {
            user: { select: { id: true, name: true, email: true, avatar: true } },
          },
        },
        _count: {
          select: {
            tasks: { where: { archived: false } },
          },
        },
      },
    });

    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    res.json({ community });
  },
);

router.patch(
  '/:id',
  requireCommunityAdmin,
  validateBody(updateCommunitySchema),
  async (req: AuthRequest, res: Response) => {
    const community = await prisma.community.update({
      where: { id: req.params.id },
      data: req.body,
      include: {
        owner: { select: { id: true, name: true, email: true } },
        _count: {
        select: {
          members: true,
          tasks: { where: { archived: false } },
        },
      },
      },
    });

    res.json({ community });
  },
);

router.delete(
  '/:id',
  async (req: AuthRequest, res: Response) => {
    const community = await prisma.community.findUnique({
      where: { id: req.params.id },
    });

    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    if (community.ownerId !== req.userId) {
      return res.status(403).json({ error: 'Only the owner can delete this community' });
    }

    await prisma.community.delete({ where: { id: req.params.id } });
    res.json({ success: true });
  },
);

export default router;
