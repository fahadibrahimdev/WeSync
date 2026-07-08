import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, Dimensions } from 'react-native';
import tw from '../theme/tw';
import { Task, TaskStatus } from '../types';
import {
  priorityColors,
  priorityLabels,
  statusColors,
  statusLabels,
} from '../theme/colors';
import { Badge, Avatar } from './ui';

const COLUMNS: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
const COLUMN_WIDTH = 288;
const BOARD_HEIGHT = Dimensions.get('window').height * 0.58;

interface KanbanBoardProps {
  tasks: Task[];
  onTaskPress: (task: Task) => void;
  onAddTask: (status: TaskStatus) => void;
  onStatusChange: (taskId: string, status: TaskStatus) => void;
}

export function KanbanBoard({
  tasks,
  onTaskPress,
  onAddTask,
  onStatusChange,
}: KanbanBoardProps) {
  const getColumnTasks = (status: TaskStatus) =>
    tasks.filter(t => t.status === status).sort((a, b) => a.position - b.position);

  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ minHeight: BOARD_HEIGHT }}
      contentContainerStyle={tw`pb-4`}>
      <View style={tw`flex-row`}>
        {COLUMNS.map((status, index) => {
          const columnTasks = getColumnTasks(status);
          return (
            <View
              key={status}
              style={[
                tw`bg-surface-light rounded-2xl border border-gray-800`,
                {
                  width: COLUMN_WIDTH,
                  height: BOARD_HEIGHT,
                  marginRight: index < COLUMNS.length - 1 ? 12 : 0,
                },
              ]}>
              <View style={tw`flex-row items-center justify-between p-4 border-b border-gray-800`}>
                <View style={tw`flex-row items-center`}>
                  <View
                    style={[
                      tw`w-3 h-3 rounded-full mr-2`,
                      { backgroundColor: statusColors[status] },
                    ]}
                  />
                  <Text style={tw`text-white font-semibold mr-2`}>
                    {statusLabels[status]}
                  </Text>
                  <View style={tw`bg-gray-700 rounded-full px-2 py-0.5`}>
                    <Text style={tw`text-gray-300 text-xs`}>
                      {columnTasks.length}
                    </Text>
                  </View>
                </View>
                <TouchableOpacity onPress={() => onAddTask(status)}>
                  <Text style={tw`text-primary-400 text-xl font-light`}>+</Text>
                </TouchableOpacity>
              </View>

              <ScrollView
                style={tw`flex-1`}
                contentContainerStyle={tw`p-3`}
                nestedScrollEnabled
                showsVerticalScrollIndicator={false}>
                {columnTasks.map(task => (
                  <TaskCard
                    key={task.id}
                    task={task}
                    onPress={() => onTaskPress(task)}
                    onMoveNext={() => {
                      const idx = COLUMNS.indexOf(status);
                      if (idx < COLUMNS.length - 1) {
                        onStatusChange(task.id, COLUMNS[idx + 1]);
                      }
                    }}
                  />
                ))}
                {columnTasks.length === 0 && (
                  <Text style={tw`text-gray-500 text-center py-8 text-sm`}>
                    No tasks
                  </Text>
                )}
              </ScrollView>
            </View>
          );
        })}
      </View>
    </ScrollView>
  );
}

function TaskCard({
  task,
  onPress,
  onMoveNext,
}: {
  task: Task;
  onPress: () => void;
  onMoveNext: () => void;
}) {
  const isOverdue =
    task.dueDate &&
    new Date(task.dueDate) < new Date() &&
    task.status !== 'done';

  const assignees = task.assignees ?? [];
  const labels = task.labels ?? [];

  return (
    <TouchableOpacity
      onPress={onPress}
      onLongPress={onMoveNext}
      style={tw`bg-surface-900 rounded-xl p-3 mb-2 border border-gray-800`}
      activeOpacity={0.7}>
      <Text style={tw`text-white font-medium mb-2`} numberOfLines={2}>
        {task.title}
      </Text>

      {task.description ? (
        <Text style={tw`text-gray-400 text-xs mb-2`} numberOfLines={2}>
          {task.description}
        </Text>
      ) : null}

      <View style={tw`flex-row flex-wrap mb-2`}>
        <Badge
          label={priorityLabels[task.priority] ?? task.priority}
          color={priorityColors[task.priority] ?? '#6B7280'}
        />
        {labels.slice(0, 2).map(label => (
          <View key={label} style={tw`ml-1.5`}>
            <Badge label={label} color="#8B5CF6" />
          </View>
        ))}
      </View>

      <View style={tw`flex-row items-center justify-between`}>
        <View style={tw`flex-row`}>
          {assignees.slice(0, 3).map((assignee, i) => (
            <View key={assignee.id} style={i > 0 ? tw`-ml-2` : undefined}>
              <Avatar name={assignee.name} size={24} />
            </View>
          ))}
        </View>
        {task.dueDate ? (
          <Text
            style={tw`text-xs ${isOverdue ? 'text-red-400' : 'text-gray-500'}`}>
            {new Date(task.dueDate).toLocaleDateString()}
          </Text>
        ) : null}
      </View>

      {task.status === 'done' && task.verified && (
        <Text style={tw`text-green-400 text-xs mt-2`}>✓ Verified</Text>
      )}
    </TouchableOpacity>
  );
}
