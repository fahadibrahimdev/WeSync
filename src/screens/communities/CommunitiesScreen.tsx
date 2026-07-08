import React from 'react';
import { View, Text, FlatList, TouchableOpacity, RefreshControl } from 'react-native';
import { CompositeScreenProps } from '@react-navigation/native';
import { BottomTabScreenProps } from '@react-navigation/bottom-tabs';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '../../theme/tw';
import { Community, MainTabParamList, RootStackParamList } from '../../types';
import { EmptyState, LoadingScreen, ScreenHeader } from '../../components/ui';
import { useCommunities } from '../../hooks/useApi';

type Props = CompositeScreenProps<
  BottomTabScreenProps<MainTabParamList, 'Communities'>,
  NativeStackScreenProps<RootStackParamList>
>;

export function CommunitiesScreen({ navigation }: Props) {
  const { data: communities, isLoading, refetch, isRefetching } = useCommunities();

  if (isLoading) return <LoadingScreen />;

  const renderCommunity = ({ item }: { item: Community }) => (
    <TouchableOpacity
      onPress={() =>
        navigation.navigate('CommunityDetail', { communityId: item.id })
      }
      style={tw`bg-surface-light rounded-2xl p-4 mb-3 border border-gray-800 flex-row items-center`}
      activeOpacity={0.7}>
      <View
        style={[
          tw`w-12 h-12 rounded-xl items-center justify-center mr-4`,
          { backgroundColor: item.color },
        ]}>
        <Text style={tw`text-white text-lg font-bold`}>
          {item.name[0].toUpperCase()}
        </Text>
      </View>
      <View style={tw`flex-1`}>
        <Text style={tw`text-white font-semibold text-base`}>{item.name}</Text>
        {item.description && (
          <Text style={tw`text-gray-400 text-sm mt-0.5`} numberOfLines={1}>
            {item.description}
          </Text>
        )}
        <View style={tw`flex-row gap-3 mt-2`}>
          <Text style={tw`text-gray-500 text-xs`}>
            {item._count?.members || 0} members
          </Text>
          <Text style={tw`text-gray-500 text-xs`}>
            {item._count?.tasks || 0} tasks
          </Text>
        </View>
      </View>
      <Text style={tw`text-gray-500 text-lg`}>›</Text>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={tw`flex-1 bg-surface-950`} edges={['top']}>
      <View style={tw`flex-1 px-5 pt-4`}>
        <ScreenHeader
          title="Communities"
          subtitle="Your workspaces"
          rightAction={
            <TouchableOpacity
              onPress={() => navigation.navigate('CreateCommunity')}
              style={tw`bg-primary-500 w-10 h-10 rounded-xl items-center justify-center`}>
              <Text style={tw`text-white text-xl font-light`}>+</Text>
            </TouchableOpacity>
          }
        />

        <FlatList
          data={communities}
          keyExtractor={item => item.id}
          renderItem={renderCommunity}
          refreshControl={
            <RefreshControl
              refreshing={isRefetching}
              onRefresh={refetch}
              tintColor="#6366F1"
            />
          }
          ListEmptyComponent={
            <EmptyState
              icon="🏘️"
              title="No communities yet"
              subtitle="Create your first community to start organizing tasks with your team"
            />
          }
          contentContainerStyle={tw`pb-8 ${!communities?.length ? 'flex-1' : ''}`}
        />
      </View>
    </SafeAreaView>
  );
}
