import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '../../theme/tw';
import { RootStackParamList, TaskPriority, TaskStatus } from '../../types';
import { Button, Input } from '../../components/ui';
import { priorityLabels, statusLabels } from '../../theme/colors';
import { useCreateTask, useMembers } from '../../hooks/useApi';
import { getErrorMessage } from '../../api/client';
import { Avatar } from '../../components/ui';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateTask'>;

const STATUSES: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
const PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];

export function CreateTaskScreen({ navigation, route }: Props) {
  const { communityId, defaultStatus = 'todo' } = route.params;
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [status, setStatus] = useState<TaskStatus>(defaultStatus);
  const [priority, setPriority] = useState<TaskPriority>('medium');
  const [labels, setLabels] = useState('');
  const [assigneeIds, setAssigneeIds] = useState<string[]>([]);

  const createTask = useCreateTask(communityId);
  const { data: members } = useMembers(communityId);

  const toggleAssignee = (userId: string) => {
    setAssigneeIds(prev =>
      prev.includes(userId) ? prev.filter(id => id !== userId) : [...prev, userId],
    );
  };

  const handleCreate = async () => {
    if (!title.trim()) {
      Alert.alert('Error', 'Task title is required');
      return;
    }
    try {
      await createTask.mutateAsync({
        title: title.trim(),
        description: description.trim() || undefined,
        status,
        priority,
        labels: labels
          .split(',')
          .map(l => l.trim())
          .filter(Boolean),
        assigneeIds,
      });
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    }
  };

  return (
    <SafeAreaView style={tw`flex-1 bg-surface-950`}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={tw`flex-1`}>
        <ScrollView contentContainerStyle={tw`px-5 py-4`}>
          <View style={tw`flex-row items-center mb-6`}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-4`}>
              <Text style={tw`text-primary-400`}>← Cancel</Text>
            </TouchableOpacity>
            <Text style={tw`text-white text-xl font-bold`}>New Task</Text>
          </View>

          <Input
            label="Title"
            placeholder="What needs to be done?"
            value={title}
            onChangeText={setTitle}
          />
          <Input
            label="Description"
            placeholder="Add more details..."
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={4}
            style={tw`h-24 pt-3`}
          />

          <Text style={tw`text-gray-300 text-sm font-medium mb-2`}>Status</Text>
          <View style={tw`flex-row flex-wrap gap-2 mb-4`}>
            {STATUSES.map(s => (
              <TouchableOpacity
                key={s}
                onPress={() => setStatus(s)}
                style={tw`px-3 py-2 rounded-lg border ${status === s ? 'bg-primary-500 border-primary-500' : 'border-gray-600'}`}>
                <Text style={tw`${status === s ? 'text-white' : 'text-gray-300'} text-sm`}>
                  {statusLabels[s]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Text style={tw`text-gray-300 text-sm font-medium mb-2`}>Priority</Text>
          <View style={tw`flex-row flex-wrap gap-2 mb-4`}>
            {PRIORITIES.map(p => (
              <TouchableOpacity
                key={p}
                onPress={() => setPriority(p)}
                style={tw`px-3 py-2 rounded-lg border ${priority === p ? 'bg-primary-500 border-primary-500' : 'border-gray-600'}`}>
                <Text style={tw`${priority === p ? 'text-white' : 'text-gray-300'} text-sm`}>
                  {priorityLabels[p]}
                </Text>
              </TouchableOpacity>
            ))}
          </View>

          <Input
            label="Labels (comma separated)"
            placeholder="bug, feature, urgent"
            value={labels}
            onChangeText={setLabels}
          />

          {members && members.length > 0 && (
            <>
              <Text style={tw`text-gray-300 text-sm font-medium mb-3`}>
                Assignees
              </Text>
              <View style={tw`flex-row flex-wrap gap-2 mb-6`}>
                {members.map(member => {
                  const selected = assigneeIds.includes(member.user.id);
                  return (
                    <TouchableOpacity
                      key={member.user.id}
                      onPress={() => toggleAssignee(member.user.id)}
                      style={tw`flex-row items-center px-3 py-2 rounded-full border ${selected ? 'bg-primary-500/20 border-primary-500' : 'border-gray-600'}`}>
                      <Avatar name={member.user.name} size={24} />
                      <Text style={tw`text-white text-sm ml-2`}>
                        {member.user.name}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </>
          )}

          <Button
            title="Create Task"
            onPress={handleCreate}
            loading={createTask.isPending}
            fullWidth
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
