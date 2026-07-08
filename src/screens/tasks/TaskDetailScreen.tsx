import React from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '../../theme/tw';
import { RootStackParamList, TaskPriority, TaskStatus } from '../../types';
import { Button, LoadingScreen, Badge, Avatar } from '../../components/ui';
import {
  priorityColors,
  priorityLabels,
  statusColors,
  statusLabels,
} from '../../theme/colors';
import {
  useTask,
  useUpdateTask,
  useDeleteTask,
  useMembers,
  useVerifyTask,
  useArchiveTask,
  useUnarchiveTask,
} from '../../hooks/useApi';
import { getErrorMessage } from '../../api/client';

type Props = NativeStackScreenProps<RootStackParamList, 'TaskDetail'>;

const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

export function TaskDetailScreen({ navigation, route }: Props) {
  const { communityId, taskId } = route.params;
  const { data: task, isLoading } = useTask(communityId, taskId);
  const { data: members } = useMembers(communityId);
  const updateTask = useUpdateTask(communityId);
  const deleteTask = useDeleteTask(communityId);
  const verifyTask = useVerifyTask(communityId);
  const archiveTask = useArchiveTask(communityId);
  const unarchiveTask = useUnarchiveTask(communityId);

  const handleStatusChange = async (status: TaskStatus) => {
    try {
      await updateTask.mutateAsync({ taskId, data: { status } });
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    }
  };

  const handlePriorityChange = async (priority: TaskPriority) => {
    try {
      await updateTask.mutateAsync({ taskId, data: { priority } });
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    }
  };

  const toggleAssignee = async (userId: string) => {
    if (!task) return;
    const current = task.assignees.map(a => a.id);
    const updated = current.includes(userId)
      ? current.filter(id => id !== userId)
      : [...current, userId];
    try {
      await updateTask.mutateAsync({ taskId, data: { assigneeIds: updated } });
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    }
  };

  const handleVerify = async () => {
    try {
      await verifyTask.mutateAsync(taskId);
      Alert.alert('Verified', 'Task marked as verified. You can now archive it.');
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    }
  };

  const handleArchive = () => {
    Alert.alert(
      'Archive Task',
      'This task will be moved to the archive and hidden from active views.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Archive',
          onPress: async () => {
            try {
              await archiveTask.mutateAsync(taskId);
              navigation.goBack();
            } catch (error) {
              Alert.alert('Error', getErrorMessage(error));
            }
          },
        },
      ],
    );
  };

  const handleUnarchive = async () => {
    try {
      await unarchiveTask.mutateAsync(taskId);
      Alert.alert('Restored', 'Task moved back to active tasks.');
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    }
  };

  const handleDelete = () => {
    Alert.alert('Delete Task', 'Are you sure you want to delete this task?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Delete',
        style: 'destructive',
        onPress: async () => {
          try {
            await deleteTask.mutateAsync(taskId);
            navigation.goBack();
          } catch (error) {
            Alert.alert('Error', getErrorMessage(error));
          }
        },
      },
    ]);
  };

  if (isLoading || !task) return <LoadingScreen />;

  const canVerify = task.status === 'done' && !task.verified && !task.archived;
  const canArchive = task.status === 'done' && task.verified && !task.archived;
  const isArchived = task.archived;

  return (
    <SafeAreaView style={tw`flex-1 bg-surface-950`}>
      <ScrollView contentContainerStyle={tw`px-5 py-4`}>
        <View style={tw`flex-row items-center justify-between mb-6`}>
          <TouchableOpacity onPress={() => navigation.goBack()}>
            <Text style={tw`text-primary-400`}>← Back</Text>
          </TouchableOpacity>
          {!isArchived && (
            <TouchableOpacity onPress={handleDelete}>
              <Text style={tw`text-red-400`}>Delete</Text>
            </TouchableOpacity>
          )}
        </View>

        {isArchived && (
          <View style={tw`bg-amber-500/10 border border-amber-500/40 rounded-xl p-3 mb-4`}>
            <Text style={tw`text-amber-400 text-sm font-medium`}>
              📦 This task is archived
            </Text>
          </View>
        )}

        <Text style={tw`text-white text-2xl font-bold mb-2`}>{task.title}</Text>
        {task.description && (
          <Text style={tw`text-gray-400 mb-6`}>{task.description}</Text>
        )}

        {!isArchived && (
          <>
            <Section title="Status">
              <View style={tw`flex-row flex-wrap`}>
                {STATUSES.map(s => (
                  <TouchableOpacity
                    key={s}
                    onPress={() => handleStatusChange(s)}
                    style={tw`mr-2 mb-2`}
                    disabled={updateTask.isPending}>
                    <Badge label={statusLabels[s]} color={statusColors[s]} />
                  </TouchableOpacity>
                ))}
              </View>
            </Section>

            <Section title="Priority">
              <View style={tw`flex-row flex-wrap`}>
                {PRIORITIES.map(p => (
                  <TouchableOpacity
                    key={p}
                    onPress={() => handlePriorityChange(p)}
                    style={tw`mr-2 mb-2`}
                    disabled={updateTask.isPending}>
                    <Badge label={priorityLabels[p]} color={priorityColors[p]} />
                  </TouchableOpacity>
                ))}
              </View>
            </Section>
          </>
        )}

        {task.verified && (
          <View style={tw`mb-6`}>
            <Badge label="Verified" color="#10B981" />
            {task.verifiedAt && (
              <Text style={tw`text-gray-500 text-xs mt-2`}>
                Verified {new Date(task.verifiedAt).toLocaleString()}
              </Text>
            )}
          </View>
        )}

        {task.labels.length > 0 && (
          <Section title="Labels">
            <View style={tw`flex-row flex-wrap`}>
              {task.labels.map(label => (
                <View key={label} style={tw`mr-2 mb-2`}>
                  <Badge label={label} color="#8B5CF6" />
                </View>
              ))}
            </View>
          </Section>
        )}

        {!isArchived && members && members.length > 0 && (
          <Section title="Assignees">
            <View style={tw`gap-2`}>
              {members.map(member => {
                const assigned = task.assignees.some(a => a.id === member.user.id);
                return (
                  <TouchableOpacity
                    key={member.user.id}
                    onPress={() => toggleAssignee(member.user.id)}
                    style={tw`flex-row items-center p-3 rounded-xl border ${assigned ? 'bg-primary-500/10 border-primary-500' : 'border-gray-700'}`}>
                    <Avatar name={member.user.name} size={32} />
                    <Text style={tw`text-white ml-3 flex-1`}>
                      {member.user.name}
                    </Text>
                    {assigned && <Text style={tw`text-primary-400`}>✓</Text>}
                  </TouchableOpacity>
                );
              })}
            </View>
          </Section>
        )}

        <View style={tw`gap-3 mt-2`}>
          {canVerify && (
            <Button
              title="Mark as Verified"
              onPress={handleVerify}
              loading={verifyTask.isPending}
              fullWidth
            />
          )}
          {canArchive && (
            <Button
              title="Archive Task"
              onPress={handleArchive}
              loading={archiveTask.isPending}
              variant="secondary"
              fullWidth
            />
          )}
          {isArchived && (
            <Button
              title="Restore from Archive"
              onPress={handleUnarchive}
              loading={unarchiveTask.isPending}
              fullWidth
            />
          )}
        </View>

        <View style={tw`mt-4 pt-4 border-t border-gray-800`}>
          <Text style={tw`text-gray-500 text-sm`}>
            Created by {task.createdBy?.name}
          </Text>
          <Text style={tw`text-gray-500 text-sm mt-1`}>
            Updated {new Date(task.updatedAt).toLocaleString()}
          </Text>
          {task.archivedAt && (
            <Text style={tw`text-gray-500 text-sm mt-1`}>
              Archived {new Date(task.archivedAt).toLocaleString()}
            </Text>
          )}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

function Section({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <View style={tw`mb-6`}>
      <Text style={tw`text-gray-400 text-sm font-semibold uppercase mb-3`}>
        {title}
      </Text>
      {children}
    </View>
  );
}
