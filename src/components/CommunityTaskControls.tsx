import React, { useMemo, useState } from 'react';
import { View, Text, TouchableOpacity, TextInput, LayoutAnimation, Platform, UIManager } from 'react-native';
import tw from '../theme/tw';
import { TaskFilters, TaskViewMode, TimeView } from '../types';
import { TaskViewToolbar } from './TaskViewToolbar';
import { TaskFilterBar } from './TaskFilterBar';

if (Platform.OS === 'android' && UIManager.setLayoutAnimationEnabledExperimental) {
  UIManager.setLayoutAnimationEnabledExperimental(true);
}

interface CommunityTaskControlsProps {
  filters: TaskFilters;
  onFiltersChange: (filters: TaskFilters) => void;
  viewMode: TaskViewMode;
  timeView: TimeView;
  referenceDate: Date;
  onViewModeChange: (mode: TaskViewMode) => void;
  onTimeViewChange: (view: TimeView) => void;
  onReferenceDateChange: (date: Date) => void;
  onOpenArchive: () => void;
  members?: Array<{ id: string; name: string }>;
}

function countActiveOptions(
  filters: TaskFilters,
  viewMode: TaskViewMode,
  timeView: TimeView,
): number {
  let count = 0;
  if (viewMode !== 'kanban') count += 1;
  if (timeView !== 'all') count += 1;
  if (filters.status) count += 1;
  if (filters.priority) count += 1;
  if (filters.assigneeId || filters.unassigned) count += 1;
  if (filters.overdue) count += 1;
  if (filters.sortBy && filters.sortBy !== 'position') count += 1;
  return count;
}

export function CommunityTaskControls({
  filters,
  onFiltersChange,
  viewMode,
  timeView,
  referenceDate,
  onViewModeChange,
  onTimeViewChange,
  onReferenceDateChange,
  onOpenArchive,
  members,
}: CommunityTaskControlsProps) {
  const [expanded, setExpanded] = useState(false);

  const activeOptionsCount = useMemo(
    () => countActiveOptions(filters, viewMode, timeView),
    [filters, viewMode, timeView],
  );

  const toggleExpanded = () => {
    LayoutAnimation.configureNext(LayoutAnimation.Presets.easeInEaseOut);
    setExpanded(prev => !prev);
  };

  return (
    <View style={tw`mb-2`}>
      <View style={tw`flex-row items-center gap-2`}>
        <View style={tw`flex-1 bg-surface-light rounded-xl border border-gray-700 flex-row items-center px-3`}>
          <Text style={tw`text-gray-500 mr-2`}>🔍</Text>
          <TextInput
            placeholder="Search tasks..."
            placeholderTextColor="#6B7280"
            value={filters.search || ''}
            onChangeText={search =>
              onFiltersChange({ ...filters, search: search || undefined })
            }
            style={tw`flex-1 text-white py-2.5`}
            returnKeyType="search"
          />
        </View>
        <TouchableOpacity
          onPress={toggleExpanded}
          style={tw`bg-surface-light rounded-xl border ${expanded ? 'border-primary-500' : 'border-gray-700'} px-3 py-2.5 flex-row items-center`}>
          <Text style={tw`text-primary-400 text-lg font-medium`}>
            {expanded ? '▲' : '▼'}
          </Text>
          {!expanded && activeOptionsCount > 0 && (
            <View style={tw`bg-primary-500 rounded-full min-w-5 h-5 items-center justify-center px-1 ml-1.5`}>
              <Text style={tw`text-white text-xs font-bold`}>{activeOptionsCount}</Text>
            </View>
          )}
        </TouchableOpacity>
      </View>

      {expanded && (
        <View style={tw`mt-3 pt-3 border-t border-gray-800`}>
          <TaskViewToolbar
            compact
            viewMode={viewMode}
            timeView={timeView}
            referenceDate={referenceDate}
            onViewModeChange={onViewModeChange}
            onTimeViewChange={onTimeViewChange}
            onReferenceDateChange={onReferenceDateChange}
            onOpenArchive={onOpenArchive}
          />
          <TaskFilterBar
            filters={filters}
            onChange={onFiltersChange}
            members={members}
            showSearch={false}
          />
        </View>
      )}
    </View>
  );
}
