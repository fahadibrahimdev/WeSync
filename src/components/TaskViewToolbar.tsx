import React from 'react';
import { View, Text, TouchableOpacity } from 'react-native';
import tw from '../theme/tw';
import { TaskViewMode, TimeView } from '../types';
import { formatTimeViewLabel, shiftReferenceDate } from '../utils/dateRanges';

interface TaskViewToolbarProps {
  viewMode: TaskViewMode;
  timeView: TimeView;
  referenceDate: Date;
  onViewModeChange: (mode: TaskViewMode) => void;
  onTimeViewChange: (view: TimeView) => void;
  onReferenceDateChange: (date: Date) => void;
  onOpenArchive: () => void;
  compact?: boolean;
}

function SegmentButton({
  label,
  active,
  onPress,
}: {
  label: string;
  active: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      onPress={onPress}
      style={tw`px-3 py-2 rounded-lg ${active ? 'bg-primary-500' : 'bg-surface-light border border-gray-700'}`}>
      <Text style={tw`text-sm font-medium ${active ? 'text-white' : 'text-gray-300'}`}>
        {label}
      </Text>
    </TouchableOpacity>
  );
}

export function TaskViewToolbar({
  viewMode,
  timeView,
  referenceDate,
  onViewModeChange,
  onTimeViewChange,
  onReferenceDateChange,
  onOpenArchive,
  compact = false,
}: TaskViewToolbarProps) {
  const shiftDate = (direction: -1 | 1) => {
    if (timeView === 'all') return;
    onReferenceDateChange(shiftReferenceDate(timeView, referenceDate, direction));
  };

  return (
    <View style={tw`${compact ? 'mb-3' : 'mb-4'}`}>
      <View style={tw`flex-row items-center justify-between mb-2`}>
        <View style={tw`flex-row gap-2`}>
          <SegmentButton
            label="Board"
            active={viewMode === 'kanban'}
            onPress={() => onViewModeChange('kanban')}
          />
          <SegmentButton
            label="List"
            active={viewMode === 'list'}
            onPress={() => onViewModeChange('list')}
          />
        </View>
        <TouchableOpacity
          onPress={onOpenArchive}
          style={tw`px-3 py-2 rounded-lg bg-surface-light border border-gray-700`}>
          <Text style={tw`text-gray-300 text-sm`}>📦 Archive</Text>
        </TouchableOpacity>
      </View>

      <View style={tw`flex-row flex-wrap gap-2 mb-2`}>
        {(['day', 'week', 'month', 'all'] as TimeView[]).map(view => (
          <SegmentButton
            key={view}
            label={view === 'day' ? 'Daily' : view === 'week' ? 'Weekly' : view === 'month' ? 'Monthly' : 'All'}
            active={timeView === view}
            onPress={() => onTimeViewChange(view)}
          />
        ))}
      </View>

      {timeView !== 'all' && (
        <View style={tw`flex-row items-center justify-between bg-surface-light rounded-xl border border-gray-700 px-3 py-2`}>
          <TouchableOpacity onPress={() => shiftDate(-1)} style={tw`px-2 py-1`}>
            <Text style={tw`text-primary-400 text-lg`}>‹</Text>
          </TouchableOpacity>
          <Text style={tw`text-white font-medium text-sm`}>
            {formatTimeViewLabel(timeView, referenceDate)}
          </Text>
          <TouchableOpacity onPress={() => shiftDate(1)} style={tw`px-2 py-1`}>
            <Text style={tw`text-primary-400 text-lg`}>›</Text>
          </TouchableOpacity>
        </View>
      )}
    </View>
  );
}

export function buildTaskQueryFilters(
  filters: import('../types').TaskFilters,
  timeView: TimeView,
  referenceDate: Date,
): import('../types').TaskFilters {
  return {
    ...filters,
    archived: false,
    timeView: timeView === 'all' ? undefined : timeView,
    referenceDate:
      timeView === 'all'
        ? undefined
        : new Date(referenceDate.getFullYear(), referenceDate.getMonth(), referenceDate.getDate()).toISOString(),
  };
}
