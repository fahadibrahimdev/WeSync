import { Router, Response } from 'express';
import { z } from 'zod';
import prisma from '../utils/prisma';
import { getDateRange } from '../utils/dateRanges';
import { parseLabels, validateBody, validateQuery } from '../utils/validation';
import {
  AuthRequest,
  authenticate,
  requireCommunityMember,
} from '../middleware/auth';

const router = Router({ mergeParams: true });

const TASK_STATUSES = ['todo', 'in_progress', 'review', 'done'] as const;
const TASK_PRIORITIES = ['low', 'medium', 'high', 'urgent'] as const;

const createTaskSchema = z.object({
  title: z.string().min(1).max(200),
  description: z.string().max(2000).optional(),
  status: z.enum(TASK_STATUSES).optional(),
  priority: z.enum(TASK_PRIORITIES).optional(),
  dueDate: z.string().datetime().optional().nullable(),
  labels: z.array(z.string()).optional(),
  assigneeIds: z.array(z.string()).optional(),
  position: z.number().int().optional(),
});

const updateTaskSchema = createTaskSchema.partial().extend({
  verified: z.boolean().optional(),
});

const taskFilterSchema = z.object({
  status: z.union([z.enum(TASK_STATUSES), z.array(z.enum(TASK_STATUSES))]).optional(),
  priority: z.union([z.enum(TASK_PRIORITIES), z.array(z.enum(TASK_PRIORITIES))]).optional(),
  assigneeId: z.string().optional(),
  search: z.string().optional(),
  dueBefore: z.string().optional(),
  dueAfter: z.string().optional(),
  labels: z.union([z.string(), z.array(z.string())]).optional(),
  sortBy: z.enum(['position', 'dueDate', 'priority', 'createdAt', 'updatedAt', 'title', 'archivedAt']).optional(),
  sortOrder: z.enum(['asc', 'desc']).optional(),
  unassigned: z.enum(['true', 'false']).optional(),
  overdue: z.enum(['true', 'false']).optional(),
  archived: z.enum(['true', 'false']).optional(),
  timeView: z.enum(['day', 'week', 'month', 'all']).optional(),
  referenceDate: z.string().optional(),
});

router.use(authenticate);
router.use(requireCommunityMember);

type TaskWithRelations = {
  id: string;
  title: string;
  description: string | null;
  status: string;
  priority: string;
  dueDate: Date | null;
  labels: string;
  position: number;
  verified: boolean;
  verifiedAt: Date | null;
  archived: boolean;
  archivedAt: Date | null;
  communityId: string;
  createdById: string;
  createdAt: Date;
  updatedAt: Date;
  assignees: Array<{
    user: { id: string; name: string; email: string; avatar: string | null };
  }>;
  createdBy: { id: string; name: string };
};

function formatTask(task: TaskWithRelations) {
  return {
    ...task,
    labels: parseLabels(task.labels),
    assignees: task.assignees.map(a => a.user),
  };
}

const taskInclude = {
  assignees: {
    include: {
      user: { select: { id: true, name: true, email: true, avatar: true } },
    },
  },
  createdBy: { select: { id: true, name: true } },
} as const;

router.get('/', validateQuery(taskFilterSchema), async (req: AuthRequest, res: Response) => {
  const filters = res.locals.validatedQuery as z.infer<typeof taskFilterSchema>;
  const communityId = req.params.communityId;

  const where: Record<string, unknown> = { communityId };

  if (filters.archived === 'true') {
    where.archived = true;
  } else {
    where.archived = false;
  }

  if (filters.status) {
    const statuses = Array.isArray(filters.status) ? filters.status : [filters.status];
    where.status = { in: statuses };
  }

  if (filters.priority) {
    const priorities = Array.isArray(filters.priority) ? filters.priority : [filters.priority];
    where.priority = { in: priorities };
  }

  if (filters.search) {
    where.OR = [
      { title: { contains: filters.search } },
      { description: { contains: filters.search } },
    ];
  }

  if (filters.dueBefore) {
    where.dueDate = { ...(where.dueDate as object), lte: new Date(filters.dueBefore) };
  }

  if (filters.dueAfter) {
    where.dueDate = { ...(where.dueDate as object), gte: new Date(filters.dueAfter) };
  }

  if (filters.unassigned === 'true') {
    where.assignees = { none: {} };
  } else if (filters.assigneeId) {
    where.assignees = { some: { userId: filters.assigneeId } };
  }

  if (filters.overdue === 'true') {
    where.dueDate = { lt: new Date() };
    where.status = { not: 'done' };
  }

  const timeView = filters.timeView || 'all';
  if (timeView !== 'all') {
    const ref = filters.referenceDate ? new Date(filters.referenceDate) : new Date();
    const { start, end } = getDateRange(timeView, ref);
    where.AND = [
      ...((where.AND as unknown[]) || []),
      {
        OR: [
          { dueDate: { gte: start, lte: end } },
          { dueDate: null, createdAt: { gte: start, lte: end } },
        ],
      },
    ];
  }

  const sortBy = filters.sortBy || (filters.archived === 'true' ? 'archivedAt' : 'position');
  const sortOrder = filters.sortOrder || 'desc';

  let tasks = await prisma.task.findMany({
    where,
    include: taskInclude,
    orderBy: { [sortBy]: sortOrder },
  });

  if (filters.labels) {
    const labelFilter = Array.isArray(filters.labels)
      ? filters.labels
      : filters.labels.split(',').map(l => l.trim());
    tasks = tasks.filter(task => {
      const taskLabels = parseLabels(task.labels);
      return labelFilter.some(l => taskLabels.includes(l));
    });
  }

  res.json({
    tasks: tasks.map(formatTask),
    filters: {
      statuses: TASK_STATUSES,
      priorities: TASK_PRIORITIES,
    },
  });
});

router.post('/', validateBody(createTaskSchema), async (req: AuthRequest, res: Response) => {
  const {
    title,
    description,
    status,
    priority,
    dueDate,
    labels,
    assigneeIds,
    position,
  } = req.body;

  const maxPosition = await prisma.task.aggregate({
    where: { communityId: req.params.communityId, status: status || 'todo', archived: false },
    _max: { position: true },
  });

  const task = await prisma.task.create({
    data: {
      title,
      description,
      status: status || 'todo',
      priority: priority || 'medium',
      dueDate: dueDate ? new Date(dueDate) : null,
      labels: JSON.stringify(labels || []),
      position: position ?? (maxPosition._max.position ?? 0) + 1,
      communityId: req.params.communityId,
      createdById: req.userId!,
      assignees: assigneeIds?.length
        ? { create: assigneeIds.map((userId: string) => ({ userId })) }
        : undefined,
    },
    include: taskInclude,
  });

  res.status(201).json({ task: formatTask(task) });
});

router.post('/reorder', async (req: AuthRequest, res: Response) => {
  const { taskOrders } = req.body as {
    taskOrders: Array<{ id: string; status: string; position: number }>;
  };

  if (!Array.isArray(taskOrders)) {
    return res.status(400).json({ error: 'taskOrders array required' });
  }

  await prisma.$transaction(
    taskOrders.map(({ id, status, position }) =>
      prisma.task.update({
        where: { id },
        data: { status, position },
      }),
    ),
  );

  res.json({ success: true });
});

router.post('/:taskId/verify', async (req: AuthRequest, res: Response) => {
  const existing = await prisma.task.findFirst({
    where: { id: req.params.taskId, communityId: req.params.communityId, archived: false },
  });

  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }

  if (existing.status !== 'done') {
    return res.status(400).json({ error: 'Only completed tasks can be verified' });
  }

  const task = await prisma.task.update({
    where: { id: req.params.taskId },
    data: { verified: true, verifiedAt: new Date() },
    include: taskInclude,
  });

  res.json({ task: formatTask(task) });
});

router.post('/:taskId/archive', async (req: AuthRequest, res: Response) => {
  const existing = await prisma.task.findFirst({
    where: { id: req.params.taskId, communityId: req.params.communityId },
  });

  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }

  if (existing.status !== 'done' || !existing.verified) {
    return res.status(400).json({
      error: 'Only verified completed tasks can be archived',
    });
  }

  const task = await prisma.task.update({
    where: { id: req.params.taskId },
    data: { archived: true, archivedAt: new Date() },
    include: taskInclude,
  });

  res.json({ task: formatTask(task) });
});

router.post('/:taskId/unarchive', async (req: AuthRequest, res: Response) => {
  const existing = await prisma.task.findFirst({
    where: { id: req.params.taskId, communityId: req.params.communityId, archived: true },
  });

  if (!existing) {
    return res.status(404).json({ error: 'Archived task not found' });
  }

  const task = await prisma.task.update({
    where: { id: req.params.taskId },
    data: { archived: false, archivedAt: null },
    include: taskInclude,
  });

  res.json({ task: formatTask(task) });
});

router.get('/:taskId', async (req: AuthRequest, res: Response) => {
  const task = await prisma.task.findFirst({
    where: {
      id: req.params.taskId,
      communityId: req.params.communityId,
    },
    include: taskInclude,
  });

  if (!task) {
    return res.status(404).json({ error: 'Task not found' });
  }

  res.json({ task: formatTask(task) });
});

router.patch('/:taskId', validateBody(updateTaskSchema), async (req: AuthRequest, res: Response) => {
  const existing = await prisma.task.findFirst({
    where: {
      id: req.params.taskId,
      communityId: req.params.communityId,
    },
  });

  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }

  const { assigneeIds, labels, dueDate, verified, ...rest } = req.body;

  const updateData: Record<string, unknown> = { ...rest };
  if (labels !== undefined) updateData.labels = JSON.stringify(labels);
  if (dueDate !== undefined) updateData.dueDate = dueDate ? new Date(dueDate) : null;

  if (verified === true && existing.status === 'done') {
    updateData.verified = true;
    updateData.verifiedAt = new Date();
  } else if (verified === false) {
    updateData.verified = false;
    updateData.verifiedAt = null;
  }

  if (rest.status && rest.status !== 'done') {
    updateData.verified = false;
    updateData.verifiedAt = null;
  }

  await prisma.task.update({
    where: { id: req.params.taskId },
    data: updateData,
  });

  if (assigneeIds !== undefined) {
    await prisma.taskAssignee.deleteMany({ where: { taskId: req.params.taskId } });
    if (assigneeIds.length > 0) {
      await prisma.taskAssignee.createMany({
        data: assigneeIds.map((userId: string) => ({
          taskId: req.params.taskId,
          userId,
        })),
      });
    }
  }

  const task = await prisma.task.findUnique({
    where: { id: req.params.taskId },
    include: taskInclude,
  });

  res.json({ task: formatTask(task!) });
});

router.delete('/:taskId', async (req: AuthRequest, res: Response) => {
  const existing = await prisma.task.findFirst({
    where: {
      id: req.params.taskId,
      communityId: req.params.communityId,
    },
  });

  if (!existing) {
    return res.status(404).json({ error: 'Task not found' });
  }

  await prisma.task.delete({ where: { id: req.params.taskId } });
  res.json({ success: true });
});

export default router;
