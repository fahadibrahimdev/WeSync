import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import prisma from '../utils/prisma';

export interface AuthRequest extends Request {
  userId?: string;
}

export function authenticate(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const header = req.headers.authorization;
  if (!header?.startsWith('Bearer ')) {
    return res.status(401).json({ error: 'Authentication required' });
  }

  const token = header.slice(7);
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET!) as {
      userId: string;
    };
    req.userId = payload.userId;
    next();
  } catch {
    return res.status(401).json({ error: 'Invalid or expired token' });
  }
}

export async function requireCommunityMember(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const communityId = req.params.communityId || req.params.id;
  if (!req.userId || !communityId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const member = await prisma.communityMember.findUnique({
    where: {
      communityId_userId: { communityId, userId: req.userId },
    },
  });

  if (!member) {
    return res.status(403).json({ error: 'Not a member of this community' });
  }

  (req as AuthRequest & { memberRole: string }).memberRole = member.role;
  next();
}

export async function requireCommunityAdmin(
  req: AuthRequest,
  res: Response,
  next: NextFunction,
) {
  const communityId = req.params.communityId || req.params.id;
  if (!req.userId || !communityId) {
    return res.status(403).json({ error: 'Access denied' });
  }

  const community = await prisma.community.findUnique({
    where: { id: communityId },
  });

  if (!community) {
    return res.status(404).json({ error: 'Community not found' });
  }

  if (community.ownerId === req.userId) {
    return next();
  }

  const member = await prisma.communityMember.findUnique({
    where: {
      communityId_userId: { communityId, userId: req.userId },
    },
  });

  if (!member || member.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access required' });
  }

  next();
}
