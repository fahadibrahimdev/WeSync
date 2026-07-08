import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  authApi,
  communityApi,
  memberApi,
  invitationApi,
  taskApi,
} from '../api';
import { STORAGE_KEYS } from '../utils/config';
import { TaskFilters } from '../types';

export const queryKeys = {
  user: ['user'] as const,
  communities: ['communities'] as const,
  community: (id: string) => ['community', id] as const,
  members: (communityId: string) => ['members', communityId] as const,
  invitations: (communityId: string) => ['invitations', communityId] as const,
  tasks: (communityId: string, filters?: TaskFilters) =>
    ['tasks', communityId, filters] as const,
  archivedTasks: (communityId: string) => ['tasks', communityId, 'archived'] as const,
  task: (communityId: string, taskId: string) =>
    ['task', communityId, taskId] as const,
  invitation: (token: string) => ['invitation', token] as const,
};

export function useCurrentUser(enabled = true) {
  return useQuery({
    queryKey: queryKeys.user,
    queryFn: async () => {
      const { data } = await authApi.me();
      return data.user;
    },
    retry: false,
    enabled,
  });
}

export function useLogin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.login,
    onSuccess: async ({ data }) => {
      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
      queryClient.setQueryData(queryKeys.user, data.user);
    },
  });
}

export function useRegister() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: authApi.register,
    onSuccess: async ({ data }) => {
      await AsyncStorage.setItem(STORAGE_KEYS.TOKEN, data.token);
      await AsyncStorage.setItem(STORAGE_KEYS.USER, JSON.stringify(data.user));
      queryClient.setQueryData(queryKeys.user, data.user);
    },
  });
}

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async () => {
      await AsyncStorage.multiRemove([STORAGE_KEYS.TOKEN, STORAGE_KEYS.USER]);
    },
    onSuccess: () => {
      queryClient.clear();
    },
  });
}

export function useCommunities() {
  return useQuery({
    queryKey: queryKeys.communities,
    queryFn: async () => {
      const { data } = await communityApi.list();
      return data.communities;
    },
  });
}

export function useCommunity(id: string) {
  return useQuery({
    queryKey: queryKeys.community(id),
    queryFn: async () => {
      const { data } = await communityApi.get(id);
      return data.community;
    },
    enabled: !!id,
  });
}

export function useCreateCommunity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: communityApi.create,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.communities });
    },
  });
}

export function useDeleteCommunity() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id }: { id: string }) => communityApi.delete(id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.communities });
    },
  });
}

export function useMembers(communityId: string) {
  return useQuery({
    queryKey: queryKeys.members(communityId),
    queryFn: async () => {
      const { data } = await memberApi.list(communityId);
      return data.members;
    },
    enabled: !!communityId,
  });
}

export function useInviteMember(communityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (email: string) => invitationApi.invite(communityId, email),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.invitations(communityId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.members(communityId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.community(communityId) });
    },
  });
}

export function useRemoveMember(communityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (userId: string) => memberApi.remove(communityId, userId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.members(communityId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.community(communityId) });
    },
  });
}

export function useInvitation(token: string) {
  return useQuery({
    queryKey: queryKeys.invitation(token),
    queryFn: async () => {
      const { data } = await invitationApi.getByToken(token);
      return data.invitation;
    },
    enabled: !!token,
    retry: false,
  });
}

export function useAcceptInvitation() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (token: string) => invitationApi.accept(token),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: queryKeys.communities });
    },
  });
}

export function useTasks(communityId: string, filters?: TaskFilters) {
  return useQuery({
    queryKey: queryKeys.tasks(communityId, filters),
    queryFn: async () => {
      const { data } = await taskApi.list(communityId, filters);
      return data.tasks;
    },
    enabled: !!communityId,
  });
}

export function useTask(communityId: string, taskId: string) {
  return useQuery({
    queryKey: queryKeys.task(communityId, taskId),
    queryFn: async () => {
      const { data } = await taskApi.get(communityId, taskId);
      return data.task;
    },
    enabled: !!communityId && !!taskId,
  });
}

export function useCreateTask(communityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: taskApi.create.bind(null, communityId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', communityId] });
      queryClient.invalidateQueries({ queryKey: queryKeys.community(communityId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.communities });
    },
  });
}

export function useUpdateTask(communityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      taskId,
      data,
    }: {
      taskId: string;
      data: Parameters<typeof taskApi.update>[2];
    }) => taskApi.update(communityId, taskId, data),
    onSuccess: (_, { taskId }) => {
      queryClient.invalidateQueries({ queryKey: ['tasks', communityId] });
      queryClient.invalidateQueries({ queryKey: queryKeys.community(communityId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.task(communityId, taskId) });
    },
  });
}

export function useDeleteTask(communityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => taskApi.delete(communityId, taskId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['tasks', communityId] });
      queryClient.invalidateQueries({ queryKey: queryKeys.community(communityId) });
      queryClient.invalidateQueries({ queryKey: queryKeys.communities });
    },
  });
}

export function useArchivedTasks(communityId: string) {
  return useQuery({
    queryKey: queryKeys.archivedTasks(communityId),
    queryFn: async () => {
      const { data } = await taskApi.list(communityId, {
        archived: true,
        sortBy: 'archivedAt',
        sortOrder: 'desc',
      });
      return data.tasks;
    },
    enabled: !!communityId,
  });
}

function invalidateTaskQueries(queryClient: ReturnType<typeof useQueryClient>, communityId: string) {
  queryClient.invalidateQueries({ queryKey: ['tasks', communityId] });
  queryClient.invalidateQueries({ queryKey: queryKeys.community(communityId) });
  queryClient.invalidateQueries({ queryKey: queryKeys.communities });
}

export function useVerifyTask(communityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => taskApi.verify(communityId, taskId),
    onSuccess: (_, taskId) => {
      invalidateTaskQueries(queryClient, communityId);
      queryClient.invalidateQueries({ queryKey: queryKeys.task(communityId, taskId) });
    },
  });
}

export function useArchiveTask(communityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => taskApi.archive(communityId, taskId),
    onSuccess: () => invalidateTaskQueries(queryClient, communityId),
  });
}

export function useUnarchiveTask(communityId: string) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (taskId: string) => taskApi.unarchive(communityId, taskId),
    onSuccess: () => invalidateTaskQueries(queryClient, communityId),
  });
}
