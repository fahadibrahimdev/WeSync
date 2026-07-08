export type TaskViewMode = 'kanban' | 'list';
export type TimeView = 'day' | 'week' | 'month' | 'all';
export type TaskStatus = 'todo' | 'in_progress' | 'review' | 'done';
export type TaskPriority = 'low' | 'medium' | 'high' | 'urgent';
export type MemberRole = 'member' | 'admin';

export interface User {
  id: string;
  email: string;
  name: string;
  avatar: string | null;
  createdAt: string;
}

export interface Community {
  id: string;
  name: string;
  description: string | null;
  color: string;
  icon: string;
  ownerId: string;
  createdAt: string;
  updatedAt: string;
  owner?: Pick<User, 'id' | 'name' | 'email'>;
  members?: CommunityMember[];
  _count?: { members: number; tasks: number };
}

export interface CommunityMember {
  id: string;
  communityId: string;
  userId: string;
  role: MemberRole;
  joinedAt: string;
  user: Pick<User, 'id' | 'name' | 'email' | 'avatar'>;
}

export interface Invitation {
  id: string;
  email: string;
  communityId: string;
  invitedById: string;
  token: string;
  status: string;
  expiresAt: string;
  createdAt: string;
  invitedBy?: Pick<User, 'id' | 'name'>;
  community?: Pick<Community, 'id' | 'name' | 'description' | 'color'>;
}

export interface Task {
  id: string;
  title: string;
  description: string | null;
  status: TaskStatus;
  priority: TaskPriority;
  dueDate: string | null;
  labels: string[];
  position: number;
  verified: boolean;
  verifiedAt: string | null;
  archived: boolean;
  archivedAt: string | null;
  communityId: string;
  createdById: string;
  createdAt: string;
  updatedAt: string;
  assignees: Pick<User, 'id' | 'name' | 'email' | 'avatar'>[];
  createdBy?: Pick<User, 'id' | 'name'>;
}

export interface TaskFilters {
  status?: TaskStatus | TaskStatus[];
  priority?: TaskPriority | TaskPriority[];
  assigneeId?: string;
  search?: string;
  dueBefore?: string;
  dueAfter?: string;
  labels?: string[];
  sortBy?: 'position' | 'dueDate' | 'priority' | 'createdAt' | 'updatedAt' | 'title' | 'archivedAt';
  sortOrder?: 'asc' | 'desc';
  unassigned?: boolean;
  overdue?: boolean;
  archived?: boolean;
  timeView?: TimeView;
  referenceDate?: string;
}

export interface AuthResponse {
  token: string;
  user: User;
  joinedCommunity?: { id: string; name: string };
}

export type RootStackParamList = {
  Auth: undefined;
  Main: undefined;
  Login: undefined;
  Register: { inviteToken?: string };
  InviteAccept: { token: string };
  CommunityDetail: { communityId: string };
  TaskDetail: { communityId: string; taskId: string };
  CreateTask: { communityId: string; defaultStatus?: TaskStatus };
  CreateCommunity: undefined;
  Members: { communityId: string };
  InviteMember: { communityId: string };
  Archive: { communityId: string };
};

export type MainTabParamList = {
  Communities: undefined;
  Profile: undefined;
};
