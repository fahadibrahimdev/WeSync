import React from 'react';
import { View, Text, TouchableOpacity, FlatList } from 'react-native';
import tw from '../theme/tw';
import { Task, TaskStatus } from '../types';
import {
  priorityColors,
  priorityLabels,
  statusColors,
  statusLabels,
} from '../theme/colors';
import { Badge, Avatar } from './ui';

const STATUS_ORDER: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];

interface TaskListViewProps {
  tasks: Task[];
  onTaskPress: (task: Task) => void;
  onAddTask: () => void;
}

export function TaskListView({ tasks, onTaskPress, onAddTask }: TaskListViewProps) {
  const sorted = [...tasks].sort((a, b) => {
    const statusDiff = STATUS_ORDER.indexOf(a.status) - STATUS_ORDER.indexOf(b.status);
    if (statusDiff !== 0) return statusDiff;
    return a.position - b.position;
  });

  return (
    <FlatList
      data={sorted}
      keyExtractor={item => item.id}
      contentContainerStyle={tw`pb-8`}
      ListHeaderComponent={
        <TouchableOpacity
          onPress={onAddTask}
          style={tw`mb-3 py-3 rounded-xl border border-dashed border-primary-500 items-center`}>
          <Text style={tw`text-primary-400 font-medium`}>+ Add Task</Text>
        </TouchableOpacity>
      }
      ListEmptyComponent={
        <View style={tw`items-center py-16`}>
          <Text style={tw`text-4xl mb-3`}>📋</Text>
          <Text style={tw`text-gray-400 text-center`}>No tasks for this period</Text>
        </View>
      }
      renderItem={({ item }) => (
        <TaskListRow task={item} onPress={() => onTaskPress(item)} />
      )}
    />
  );
}

function TaskListRow({ task, onPress }: { task: Task; onPress: () => void }) {
  const assignees = task.assignees ?? [];

  return (
    <TouchableOpacity
      onPress={onPress}
      style={tw`bg-surface-light rounded-xl p-4 mb-2 border border-gray-800`}
      activeOpacity={0.7}>
      <View style={tw`flex-row items-start justify-between mb-2`}>
        <Text style={tw`text-white font-semibold flex-1 mr-2`} numberOfLines={2}>
          {task.title}
        </Text>
        <Badge label={statusLabels[task.status]} color={statusColors[task.status]} />
      </View>

      {task.description ? (
        <Text style={tw`text-gray-400 text-sm mb-2`} numberOfLines={2}>
          {task.description}
        </Text>
      ) : null}

      <View style={tw`flex-row items-center justify-between`}>
        <View style={tw`flex-row items-center`}>
          <Badge
            label={priorityLabels[task.priority]}
            color={priorityColors[task.priority]}
          />
          {task.dueDate ? (
            <Text style={tw`text-gray-500 text-xs ml-2`}>
              Due {new Date(task.dueDate).toLocaleDateString()}
            </Text>
          ) : null}
        </View>
        <View style={tw`flex-row`}>
          {assignees.slice(0, 2).map((a, i) => (
            <View key={a.id} style={i > 0 ? tw`-ml-2` : undefined}>
              <Avatar name={a.name} size={24} />
            </View>
          ))}
        </View>
      </View>

      {task.status === 'done' && task.verified && (
        <Text style={tw`text-green-400 text-xs mt-2`}>✓ Verified — ready to archive</Text>
      )}
    </TouchableOpacity>
  );
}
