import api from './client';
import {
  AuthResponse,
  Community,
  CommunityMember,
  Invitation,
  Task,
  TaskFilters,
  User,
} from '../types';

export const authApi = {
  register: (data: {
    email: string;
    name: string;
    password: string;
    inviteToken?: string;
  }) => api.post<AuthResponse>('/auth/register', data),

  login: (data: { email: string; password: string }) =>
    api.post<AuthResponse>('/auth/login', data),

  me: () => api.get<{ user: User }>('/auth/me'),
};

export const communityApi = {
  list: () => api.get<{ communities: Community[] }>('/communities'),

  get: (id: string) => api.get<{ community: Community }>(`/communities/${id}`),

  create: (data: {
    name: string;
    description?: string;
    color?: string;
    icon?: string;
  }) => api.post<{ community: Community }>('/communities', data),

  update: (
    id: string,
    data: Partial<{ name: string; description: string; color: string; icon: string }>,
  ) => api.patch<{ community: Community }>(`/communities/${id}`, data),

  delete: (id: string) => api.delete(`/communities/${id}`),
};

export const memberApi = {
  list: (communityId: string) =>
    api.get<{ members: CommunityMember[] }>(`/communities/${communityId}/members`),

  updateRole: (communityId: string, userId: string, role: string) =>
    api.patch<{ member: CommunityMember }>(
      `/communities/${communityId}/members/${userId}`,
      { role },
    ),

  remove: (communityId: string, userId: string) =>
    api.delete(`/communities/${communityId}/members/${userId}`),

  leave: (communityId: string) =>
    api.post(`/communities/${communityId}/members/leave`),
};

export const invitationApi = {
  list: (communityId: string) =>
    api.get<{ invitations: Invitation[] }>(`/communities/${communityId}/invitations`),

  invite: (communityId: string, email: string) =>
    api.post<{
      invitation: Invitation | null;
      addedDirectly: boolean;
      emailSent?: boolean;
      inviteLink?: string;
      member?: { id: string; name: string; email: string };
    }>(`/communities/${communityId}/invitations`, { email }),

  getByToken: (token: string) =>
    api.get<{ invitation: Invitation }>(`/invitations/token/${token}`),

  accept: (token: string) =>
    api.post<{ community: Community }>(`/invitations/accept/${token}`),
};

export const taskApi = {
  list: (communityId: string, filters?: TaskFilters) => {
    const params: Record<string, string> = {};
    if (filters) {
      Object.entries(filters).forEach(([key, value]) => {
        if (value === undefined || value === null || value === '') return;
        if (Array.isArray(value)) {
          params[key] = value.join(',');
        } else if (typeof value === 'boolean') {
          params[key] = value ? 'true' : 'false';
        } else {
          params[key] = String(value);
        }
      });
    }
    return api.get<{ tasks: Task[] }>(`/communities/${communityId}/tasks`, { params });
  },

  get: (communityId: string, taskId: string) =>
    api.get<{ task: Task }>(`/communities/${communityId}/tasks/${taskId}`),

  create: (
    communityId: string,
    data: {
      title: string;
      description?: string;
      status?: string;
      priority?: string;
      dueDate?: string | null;
      labels?: string[];
      assigneeIds?: string[];
    },
  ) => api.post<{ task: Task }>(`/communities/${communityId}/tasks`, data),

  update: (
    communityId: string,
    taskId: string,
    data: Partial<{
      title: string;
      description: string;
      status: string;
      priority: string;
      dueDate: string | null;
      labels: string[];
      assigneeIds: string[];
      position: number;
    }>,
  ) => api.patch<{ task: Task }>(`/communities/${communityId}/tasks/${taskId}`, data),

  delete: (communityId: string, taskId: string) =>
    api.delete(`/communities/${communityId}/tasks/${taskId}`),

  reorder: (
    communityId: string,
    taskOrders: Array<{ id: string; status: string; position: number }>,
  ) => api.post(`/communities/${communityId}/tasks/reorder`, { taskOrders }),

  verify: (communityId: string, taskId: string) =>
    api.post<{ task: Task }>(`/communities/${communityId}/tasks/${taskId}/verify`),

  archive: (communityId: string, taskId: string) =>
    api.post<{ task: Task }>(`/communities/${communityId}/tasks/${taskId}/archive`),

  unarchive: (communityId: string, taskId: string) =>
    api.post<{ task: Task }>(`/communities/${communityId}/tasks/${taskId}/unarchive`),
};
