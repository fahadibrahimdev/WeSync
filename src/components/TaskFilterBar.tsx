import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ScrollView,
  Modal,
  TextInput,
} from 'react-native';
import tw from '../theme/tw';
import { TaskFilters, TaskPriority, TaskStatus } from '../types';
import { priorityLabels, statusLabels } from '../theme/colors';
import { Button } from './ui';

const ALL_STATUSES: TaskStatus[] = ['todo', 'in_progress', 'review', 'done'];
const ALL_PRIORITIES: TaskPriority[] = ['low', 'medium', 'high', 'urgent'];
const SORT_OPTIONS = [
  { value: 'position', label: 'Position' },
  { value: 'dueDate', label: 'Due Date' },
  { value: 'priority', label: 'Priority' },
  { value: 'createdAt', label: 'Created' },
  { value: 'updatedAt', label: 'Updated' },
  { value: 'title', label: 'Title' },
] as const;

interface TaskFilterBarProps {
  filters: TaskFilters;
  onChange: (filters: TaskFilters) => void;
  members?: Array<{ id: string; name: string }>;
  showSearch?: boolean;
}

export function TaskFilterBar({
  filters,
  onChange,
  members,
  showSearch = true,
}: TaskFilterBarProps) {
  const [showModal, setShowModal] = useState(false);
  const [localFilters, setLocalFilters] = useState<TaskFilters>(filters);

  const activeCount = [
    filters.status,
    filters.priority,
    filters.assigneeId,
    filters.unassigned,
    filters.overdue,
    filters.sortBy && filters.sortBy !== 'position' ? filters.sortBy : null,
  ].filter(Boolean).length;

  const applyFilters = () => {
    onChange(localFilters);
    setShowModal(false);
  };

  const clearFilters = () => {
    const cleared: TaskFilters = { search: filters.search };
    setLocalFilters(cleared);
    onChange(cleared);
    setShowModal(false);
  };

  const toggleStatus = (status: TaskStatus) => {
    const current = Array.isArray(localFilters.status)
      ? localFilters.status
      : localFilters.status
        ? [localFilters.status]
        : [];
    const updated = current.includes(status)
      ? current.filter(s => s !== status)
      : [...current, status];
    setLocalFilters({
      ...localFilters,
      status: updated.length ? updated : undefined,
    });
  };

  const togglePriority = (priority: TaskPriority) => {
    const current = Array.isArray(localFilters.priority)
      ? localFilters.priority
      : localFilters.priority
        ? [localFilters.priority]
        : [];
    const updated = current.includes(priority)
      ? current.filter(p => p !== priority)
      : [...current, priority];
    setLocalFilters({
      ...localFilters,
      priority: updated.length ? updated : undefined,
    });
  };

  return (
    <View style={tw`${showSearch ? 'mb-4' : 'mb-0'}`}>
      <View style={tw`flex-row gap-2`}>
        {showSearch && (
          <View style={tw`flex-1 bg-surface-light rounded-xl border border-gray-700 flex-row items-center px-3`}>
            <Text style={tw`text-gray-500 mr-2`}>🔍</Text>
            <TextInput
              placeholder="Search tasks..."
              placeholderTextColor="#6B7280"
              value={filters.search || ''}
              onChangeText={search => onChange({ ...filters, search: search || undefined })}
              style={tw`flex-1 text-white py-3`}
            />
          </View>
        )}
        <TouchableOpacity
          onPress={() => {
            setLocalFilters(filters);
            setShowModal(true);
          }}
          style={tw`${showSearch ? '' : 'flex-1 '}bg-surface-light rounded-xl border border-gray-700 px-4 py-3 flex-row items-center justify-center`}>
          <Text style={tw`text-white font-medium`}>
            Advanced Filters{activeCount > 0 ? ` (${activeCount})` : ''}
          </Text>
        </TouchableOpacity>
      </View>

      <Modal visible={showModal} animationType="slide" transparent>
        <View style={tw`flex-1 bg-black/60 justify-end`}>
          <View style={tw`bg-surface-900 rounded-t-3xl max-h-[85%]`}>
            <View style={tw`flex-row items-center justify-between p-5 border-b border-gray-800`}>
              <Text style={tw`text-white text-xl font-bold`}>Filter Tasks</Text>
              <TouchableOpacity onPress={() => setShowModal(false)}>
                <Text style={tw`text-gray-400 text-lg`}>✕</Text>
              </TouchableOpacity>
            </View>

            <ScrollView style={tw`px-5 py-4`}>
              <Text style={tw`text-gray-400 text-sm font-semibold mb-3 uppercase`}>
                Status
              </Text>
              <View style={tw`flex-row flex-wrap gap-2 mb-6`}>
                {ALL_STATUSES.map(status => {
                  const selected = Array.isArray(localFilters.status)
                    ? localFilters.status.includes(status)
                    : localFilters.status === status;
                  return (
                    <TouchableOpacity
                      key={status}
                      onPress={() => toggleStatus(status)}
                      style={tw`px-4 py-2 rounded-full border ${selected ? 'bg-primary-500 border-primary-500' : 'border-gray-600'}`}>
                      <Text style={tw`${selected ? 'text-white' : 'text-gray-300'} text-sm font-medium`}>
                        {statusLabels[status]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              <Text style={tw`text-gray-400 text-sm font-semibold mb-3 uppercase`}>
                Priority
              </Text>
              <View style={tw`flex-row flex-wrap gap-2 mb-6`}>
                {ALL_PRIORITIES.map(priority => {
                  const selected = Array.isArray(localFilters.priority)
                    ? localFilters.priority.includes(priority)
                    : localFilters.priority === priority;
                  return (
                    <TouchableOpacity
                      key={priority}
                      onPress={() => togglePriority(priority)}
                      style={tw`px-4 py-2 rounded-full border ${selected ? 'bg-primary-500 border-primary-500' : 'border-gray-600'}`}>
                      <Text style={tw`${selected ? 'text-white' : 'text-gray-300'} text-sm font-medium`}>
                        {priorityLabels[priority]}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>

              {members && members.length > 0 && (
                <>
                  <Text style={tw`text-gray-400 text-sm font-semibold mb-3 uppercase`}>
                    Assignee
                  </Text>
                  <View style={tw`flex-row flex-wrap gap-2 mb-6`}>
                    <TouchableOpacity
                      onPress={() =>
                        setLocalFilters({
                          ...localFilters,
                          assigneeId: undefined,
                          unassigned: !localFilters.unassigned,
                        })
                      }
                      style={tw`px-4 py-2 rounded-full border ${localFilters.unassigned ? 'bg-primary-500 border-primary-500' : 'border-gray-600'}`}>
                      <Text style={tw`${localFilters.unassigned ? 'text-white' : 'text-gray-300'} text-sm`}>
                        Unassigned
                      </Text>
                    </TouchableOpacity>
                    {members.map(member => (
                      <TouchableOpacity
                        key={member.id}
                        onPress={() =>
                          setLocalFilters({
                            ...localFilters,
                            assigneeId: member.id,
                            unassigned: false,
                          })
                        }
                        style={tw`px-4 py-2 rounded-full border ${localFilters.assigneeId === member.id ? 'bg-primary-500 border-primary-500' : 'border-gray-600'}`}>
                        <Text style={tw`${localFilters.assigneeId === member.id ? 'text-white' : 'text-gray-300'} text-sm`}>
                          {member.name}
                        </Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                </>
              )}

              <Text style={tw`text-gray-400 text-sm font-semibold mb-3 uppercase`}>
                Quick Filters
              </Text>
              <View style={tw`flex-row flex-wrap gap-2 mb-6`}>
                <TouchableOpacity
                  onPress={() =>
                    setLocalFilters({
                      ...localFilters,
                      overdue: !localFilters.overdue,
                    })
                  }
                  style={tw`px-4 py-2 rounded-full border ${localFilters.overdue ? 'bg-red-500 border-red-500' : 'border-gray-600'}`}>
                  <Text style={tw`${localFilters.overdue ? 'text-white' : 'text-gray-300'} text-sm`}>
                    Overdue
                  </Text>
                </TouchableOpacity>
              </View>

              <Text style={tw`text-gray-400 text-sm font-semibold mb-3 uppercase`}>
                Sort By
              </Text>
              <View style={tw`flex-row flex-wrap gap-2 mb-4`}>
                {SORT_OPTIONS.map(option => (
                  <TouchableOpacity
                    key={option.value}
                    onPress={() =>
                      setLocalFilters({
                        ...localFilters,
                        sortBy: option.value,
                      })
                    }
                    style={tw`px-4 py-2 rounded-full border ${localFilters.sortBy === option.value ? 'bg-primary-500 border-primary-500' : 'border-gray-600'}`}>
                    <Text style={tw`${localFilters.sortBy === option.value ? 'text-white' : 'text-gray-300'} text-sm`}>
                      {option.label}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>

              <View style={tw`flex-row gap-2 mb-4`}>
                {(['asc', 'desc'] as const).map(order => (
                  <TouchableOpacity
                    key={order}
                    onPress={() =>
                      setLocalFilters({ ...localFilters, sortOrder: order })
                    }
                    style={tw`flex-1 py-2 rounded-xl border items-center ${(localFilters.sortOrder || 'asc') === order ? 'bg-primary-500 border-primary-500' : 'border-gray-600'}`}>
                    <Text style={tw`text-white text-sm font-medium`}>
                      {order === 'asc' ? 'Ascending' : 'Descending'}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </ScrollView>

            <View style={tw`flex-row gap-3 p-5 border-t border-gray-800`}>
              <View style={tw`flex-1`}>
                <Button title="Clear" onPress={clearFilters} variant="secondary" fullWidth />
              </View>
              <View style={tw`flex-1`}>
                <Button title="Apply" onPress={applyFilters} fullWidth />
              </View>
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}
