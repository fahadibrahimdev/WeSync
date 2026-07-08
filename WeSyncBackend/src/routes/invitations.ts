import { Router, Response } from 'express';
import { v4 as uuidv4 } from 'uuid';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { validateBody } from '../utils/validation';
import { sendInvitationEmail } from '../services/email';
import {
  AuthRequest,
  authenticate,
  requireCommunityAdmin,
  requireCommunityMember,
} from '../middleware/auth';

const router = Router({ mergeParams: true });

const inviteSchema = z.object({
  email: z.string().email(),
});

router.use(authenticate);

router.get(
  '/',
  requireCommunityMember,
  async (req: AuthRequest, res: Response) => {
    const invitations = await prisma.invitation.findMany({
      where: { communityId: req.params.communityId },
      include: {
        invitedBy: { select: { id: true, name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    res.json({ invitations });
  },
);

router.post(
  '/',
  requireCommunityAdmin,
  validateBody(inviteSchema),
  async (req: AuthRequest, res: Response) => {
    const { email } = req.body;
    const communityId = req.params.communityId;

    const community = await prisma.community.findUnique({
      where: { id: communityId },
    });

    if (!community) {
      return res.status(404).json({ error: 'Community not found' });
    }

    const existingUser = await prisma.user.findUnique({ where: { email } });
    if (existingUser) {
      const existingMember = await prisma.communityMember.findUnique({
        where: {
          communityId_userId: { communityId, userId: existingUser.id },
        },
      });
      if (existingMember) {
        return res.status(409).json({ error: 'User is already a member' });
      }

      await prisma.communityMember.create({
        data: { communityId, userId: existingUser.id, role: 'member' },
      });

      return res.status(201).json({
        invitation: null,
        addedDirectly: true,
        member: {
          id: existingUser.id,
          name: existingUser.name,
          email: existingUser.email,
        },
      });
    }

    const token = uuidv4();
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 7);

    const invitation = await prisma.invitation.upsert({
      where: {
        communityId_email: { communityId, email },
      },
      create: {
        email,
        communityId,
        invitedById: req.userId!,
        token,
        expiresAt,
      },
      update: {
        token,
        status: 'pending',
        expiresAt,
        invitedById: req.userId!,
      },
      include: {
        invitedBy: { select: { id: true, name: true } },
      },
    });

    const inviter = await prisma.user.findUnique({
      where: { id: req.userId! },
    });

    const emailResult = await sendInvitationEmail(
      email,
      community.name,
      invitation.token,
      inviter?.name || 'A team member',
    );

    res.status(201).json({
      invitation,
      addedDirectly: false,
      emailSent: emailResult.sent,
      inviteLink: emailResult.inviteLink,
    });
  },
);

router.delete(
  '/:invitationId',
  requireCommunityAdmin,
  async (req: AuthRequest, res: Response) => {
    await prisma.invitation.delete({
      where: { id: req.params.invitationId },
    });
    res.json({ success: true });
  },
);

router.get('/token/:token', async (req, res) => {
  const invitation = await prisma.invitation.findUnique({
    where: { token: req.params.token },
    include: {
      community: { select: { id: true, name: true, description: true, color: true } },
      invitedBy: { select: { id: true, name: true } },
    },
  });

  if (!invitation) {
    return res.status(404).json({ error: 'Invitation not found' });
  }

  if (invitation.status !== 'pending' || invitation.expiresAt < new Date()) {
    return res.status(410).json({ error: 'Invitation expired or already used' });
  }

  res.json({ invitation });
});

router.post('/accept/:token', authenticate, async (req: AuthRequest, res: Response) => {
  const invitation = await prisma.invitation.findUnique({
    where: { token: req.params.token },
    include: { community: true },
  });

  if (!invitation) {
    return res.status(404).json({ error: 'Invitation not found' });
  }

  if (invitation.status !== 'pending' || invitation.expiresAt < new Date()) {
    return res.status(410).json({ error: 'Invitation expired or already used' });
  }

  const user = await prisma.user.findUnique({ where: { id: req.userId! } });
  if (user?.email.toLowerCase() !== invitation.email.toLowerCase()) {
    return res.status(403).json({
      error: 'This invitation was sent to a different email address',
    });
  }

  const existing = await prisma.communityMember.findUnique({
    where: {
      communityId_userId: {
        communityId: invitation.communityId,
        userId: req.userId!,
      },
    },
  });

  if (existing) {
    return res.status(409).json({ error: 'Already a member' });
  }

  await prisma.$transaction([
    prisma.communityMember.create({
      data: {
        communityId: invitation.communityId,
        userId: req.userId!,
        role: 'member',
      },
    }),
    prisma.invitation.update({
      where: { id: invitation.id },
      data: { status: 'accepted' },
    }),
  ]);

  res.json({ community: invitation.community });
});

export default router;
