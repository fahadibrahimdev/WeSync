import React, { useState, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '../../theme/tw';
import { RootStackParamList, TaskFilters, TaskStatus, TaskViewMode, TimeView } from '../../types';
import { LoadingScreen } from '../../components/ui';
import { KanbanBoard } from '../../components/KanbanBoard';
import { TaskListView } from '../../components/TaskListView';
import { CommunityTaskControls } from '../../components/CommunityTaskControls';
import { buildTaskQueryFilters } from '../../components/TaskViewToolbar';
import {
  useCommunity,
  useTasks,
  useUpdateTask,
  useMembers,
} from '../../hooks/useApi';
import { getErrorMessage } from '../../api/client';

type Props = NativeStackScreenProps<RootStackParamList, 'CommunityDetail'>;

export function CommunityDetailScreen({ navigation, route }: Props) {
  const { communityId } = route.params;
  const [filters, setFilters] = useState<TaskFilters>({});
  const [viewMode, setViewMode] = useState<TaskViewMode>('kanban');
  const [timeView, setTimeView] = useState<TimeView>('all');
  const [referenceDate, setReferenceDate] = useState(new Date());

  const queryFilters = useMemo(
    () => buildTaskQueryFilters(filters, timeView, referenceDate),
    [filters, timeView, referenceDate],
  );

  const { data: community, isLoading, refetch } = useCommunity(communityId);
  const { data: tasks, refetch: refetchTasks } = useTasks(communityId, queryFilters);
  const { data: members } = useMembers(communityId);
  const updateTask = useUpdateTask(communityId);

  useFocusEffect(
    useCallback(() => {
      refetchTasks();
      refetch();
    }, [refetchTasks, refetch]),
  );

  const handleStatusChange = async (taskId: string, status: TaskStatus) => {
    try {
      await updateTask.mutateAsync({ taskId, data: { status } });
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    }
  };

  const memberOptions = members?.map(m => ({ id: m.user.id, name: m.user.name }));

  if (isLoading) return <LoadingScreen />;

  const activeTasks = tasks ?? [];

  return (
    <SafeAreaView style={tw`flex-1 bg-surface-950`} edges={['top']}>
      <View style={tw`px-5 pt-3 pb-1`}>
        <View style={tw`flex-row items-center mb-3`}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-2`}>
            <Text style={tw`text-primary-400 text-lg`}>←</Text>
          </TouchableOpacity>
          <View
            style={[
              tw`w-9 h-9 rounded-lg items-center justify-center mr-2`,
              { backgroundColor: community?.color || '#6366F1' },
            ]}>
            <Text style={tw`text-white font-bold text-sm`}>
              {community?.name?.[0] || 'C'}
            </Text>
          </View>
          <View style={tw`flex-1`}>
            <Text style={tw`text-white text-lg font-bold`} numberOfLines={1}>
              {community?.name}
            </Text>
            <Text style={tw`text-gray-500 text-xs`}>
              {activeTasks.length} tasks · {community?.members?.length || members?.length || 0} members
            </Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('Members', { communityId })}
            style={tw`bg-surface-light p-2 rounded-lg border border-gray-700 mr-1.5`}>
            <Text style={tw`text-sm`}>👥</Text>
          </TouchableOpacity>
          <TouchableOpacity
            onPress={() => navigation.navigate('InviteMember', { communityId })}
            style={tw`bg-primary-500 p-2 rounded-lg`}>
            <Text style={tw`text-white text-sm`}>+</Text>
          </TouchableOpacity>
        </View>

        <CommunityTaskControls
          filters={filters}
          onFiltersChange={setFilters}
          viewMode={viewMode}
          timeView={timeView}
          referenceDate={referenceDate}
          onViewModeChange={setViewMode}
          onTimeViewChange={setTimeView}
          onReferenceDateChange={setReferenceDate}
          onOpenArchive={() => navigation.navigate('Archive', { communityId })}
          members={memberOptions}
        />
      </View>

      <View style={tw`flex-1 px-5`}>
        {viewMode === 'kanban' ? (
          <KanbanBoard
            tasks={activeTasks}
            onTaskPress={task =>
              navigation.navigate('TaskDetail', { communityId, taskId: task.id })
            }
            onAddTask={status =>
              navigation.navigate('CreateTask', { communityId, defaultStatus: status })
            }
            onStatusChange={handleStatusChange}
          />
        ) : (
          <TaskListView
            tasks={activeTasks}
            onTaskPress={task =>
              navigation.navigate('TaskDetail', { communityId, taskId: task.id })
            }
            onAddTask={() =>
              navigation.navigate('CreateTask', { communityId, defaultStatus: 'todo' })
            }
          />
        )}
      </View>
    </SafeAreaView>
  );
}
