import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { validateBody } from '../utils/validation';
import {
  AuthRequest,
  authenticate,
  requireCommunityAdmin,
  requireCommunityMember,
} from '../middleware/auth';

const router = Router({ mergeParams: true });

const updateRoleSchema = z.object({
  role: z.enum(['member', 'admin']),
});

router.use(authenticate);

router.get(
  '/',
  requireCommunityMember,
  async (req: AuthRequest, res: Response) => {
    const members = await prisma.communityMember.findMany({
      where: { communityId: req.params.communityId },
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
      },
      orderBy: { joinedAt: 'asc' },
    });

    res.json({ members });
  },
);

router.patch(
  '/:userId',
  requireCommunityAdmin,
  validateBody(updateRoleSchema),
  async (req: AuthRequest, res: Response) => {
    const community = await prisma.community.findUnique({
      where: { id: req.params.communityId },
    });

    if (community?.ownerId === req.params.userId) {
      return res.status(400).json({ error: 'Cannot change owner role' });
    }

    const member = await prisma.communityMember.update({
      where: {
        communityId_userId: {
          communityId: req.params.communityId,
          userId: req.params.userId,
        },
      },
      data: { role: req.body.role },
      include: {
        user: { select: { id: true, name: true, email: true, avatar: true } },
      },
    });

    res.json({ member });
  },
);

router.delete(
  '/:userId',
  requireCommunityAdmin,
  async (req: AuthRequest, res: Response) => {
    const community = await prisma.community.findUnique({
      where: { id: req.params.communityId },
    });

    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    if (community.ownerId === req.params.userId) {
      return res.status(400).json({ error: 'Cannot remove the community owner' });
    }

    if (req.params.userId === req.userId) {
      return res.status(400).json({ error: 'Cannot remove yourself' });
    }

    await prisma.communityMember.delete({
      where: {
        communityId_userId: {
          communityId: req.params.communityId,
          userId: req.params.userId,
        },
      },
    });

    res.json({ success: true });
  },
);

router.post('/leave', requireCommunityMember, async (req: AuthRequest, res: Response) => {
  const community = await prisma.community.findUnique({
    where: { id: req.params.communityId },
  });

  if (community?.ownerId === req.userId) {
    return res.status(400).json({
      error: 'Owner cannot leave. Transfer ownership or delete the community.',
    });
  }

  await prisma.communityMember.delete({
    where: {
      communityId_userId: {
        communityId: req.params.communityId,
        userId: req.userId!,
      },
    },
  });

  res.json({ success: true });
});

export default router;
