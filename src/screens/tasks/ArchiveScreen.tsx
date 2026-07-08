import React from 'react';
import { View, Text, FlatList, TouchableOpacity, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '../../theme/tw';
import { RootStackParamList, Task } from '../../types';
import { Badge, LoadingScreen } from '../../components/ui';
import { statusLabels, statusColors, priorityLabels, priorityColors } from '../../theme/colors';
import { useArchivedTasks, useUnarchiveTask } from '../../hooks/useApi';
import { getErrorMessage } from '../../api/client';

type Props = NativeStackScreenProps<RootStackParamList, 'Archive'>;

export function ArchiveScreen({ navigation, route }: Props) {
  const { communityId } = route.params;
  const { data: tasks, isLoading } = useArchivedTasks(communityId);
  const unarchive = useUnarchiveTask(communityId);

  const handleUnarchive = (task: Task) => {
    Alert.alert('Restore Task', `Restore "${task.title}" to active tasks?`, [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Restore',
        onPress: async () => {
          try {
            await unarchive.mutateAsync(task.id);
          } catch (error) {
            Alert.alert('Error', getErrorMessage(error));
          }
        },
      },
    ]);
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <SafeAreaView style={tw`flex-1 bg-surface-950`}>
      <View style={tw`px-5 pt-4 flex-1`}>
        <View style={tw`flex-row items-center mb-2`}>
          <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-4`}>
            <Text style={tw`text-primary-400`}>← Back</Text>
          </TouchableOpacity>
          <Text style={tw`text-white text-xl font-bold`}>Archive</Text>
        </View>
        <Text style={tw`text-gray-500 text-sm mb-6`}>
          Verified completed tasks are stored here and excluded from active views.
        </Text>

        <FlatList
          data={tasks}
          keyExtractor={item => item.id}
          ListEmptyComponent={
            <View style={tw`items-center py-16`}>
              <Text style={tw`text-4xl mb-3`}>📦</Text>
              <Text style={tw`text-gray-400 text-center`}>
                No archived tasks yet.{'\n'}Verify completed tasks, then archive them.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <TouchableOpacity
              onPress={() =>
                navigation.navigate('TaskDetail', { communityId, taskId: item.id })
              }
              onLongPress={() => handleUnarchive(item)}
              style={tw`bg-surface-light rounded-xl p-4 mb-2 border border-gray-800`}>
              <Text style={tw`text-white font-semibold mb-1`}>{item.title}</Text>
              <View style={tw`flex-row flex-wrap gap-2 mb-2`}>
                <Badge label={statusLabels[item.status]} color={statusColors[item.status]} />
                <Badge
                  label={priorityLabels[item.priority]}
                  color={priorityColors[item.priority]}
                />
                <Badge label="Verified" color="#10B981" />
              </View>
              {item.archivedAt && (
                <Text style={tw`text-gray-500 text-xs`}>
                  Archived {new Date(item.archivedAt).toLocaleString()}
                </Text>
              )}
              <Text style={tw`text-primary-400 text-xs mt-2`}>
                Long press to restore
              </Text>
            </TouchableOpacity>
          )}
        />
      </View>
    </SafeAreaView>
  );
}
