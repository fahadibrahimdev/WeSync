import React from 'react';
import {
  View,
  Text,
  FlatList,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '../../theme/tw';
import { CommunityMember, RootStackParamList } from '../../types';
import { Avatar, LoadingScreen } from '../../components/ui';
import { useMembers, useRemoveMember } from '../../hooks/useApi';
import { getErrorMessage } from '../../api/client';

type Props = NativeStackScreenProps<RootStackParamList, 'Members'>;

export function MembersScreen({ navigation, route }: Props) {
  const { communityId } = route.params;
  const { data: members, isLoading } = useMembers(communityId);
  const removeMember = useRemoveMember(communityId);

  const handleRemove = (member: CommunityMember) => {
    Alert.alert(
      'Remove Member',
      `Remove ${member.user.name} from this community?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Remove',
          style: 'destructive',
          onPress: async () => {
            try {
              await removeMember.mutateAsync(member.user.id);
            } catch (error) {
              Alert.alert('Error', getErrorMessage(error));
            }
          },
        },
      ],
    );
  };

  if (isLoading) return <LoadingScreen />;

  const renderMember = ({ item }: { item: CommunityMember }) => (
    <View
      style={tw`flex-row items-center bg-surface-light rounded-xl p-4 mb-2 border border-gray-800`}>
      <Avatar name={item.user.name} size={44} />
      <View style={tw`flex-1 ml-3`}>
        <Text style={tw`text-white font-semibold`}>{item.user.name}</Text>
        <Text style={tw`text-gray-400 text-sm`}>{item.user.email}</Text>
      </View>
      <View style={tw`items-end`}>
        <Text style={tw`text-primary-400 text-xs font-medium capitalize mb-1`}>
          {item.role}
        </Text>
        {item.role !== 'admin' && (
          <TouchableOpacity onPress={() => handleRemove(item)}>
            <Text style={tw`text-red-400 text-xs`}>Remove</Text>
          </TouchableOpacity>
        )}
      </View>
    </View>
  );

  return (
    <SafeAreaView style={tw`flex-1 bg-surface-950`}>
      <View style={tw`px-5 pt-4 flex-1`}>
        <View style={tw`flex-row items-center justify-between mb-6`}>
          <View style={tw`flex-row items-center`}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-4`}>
              <Text style={tw`text-primary-400`}>←</Text>
            </TouchableOpacity>
            <Text style={tw`text-white text-xl font-bold`}>Members</Text>
          </View>
          <TouchableOpacity
            onPress={() => navigation.navigate('InviteMember', { communityId })}
            style={tw`bg-primary-500 px-4 py-2 rounded-xl`}>
            <Text style={tw`text-white font-medium`}>Invite</Text>
          </TouchableOpacity>
        </View>

        <FlatList
          data={members}
          keyExtractor={item => item.id}
          renderItem={renderMember}
          ListEmptyComponent={
            <Text style={tw`text-gray-500 text-center py-8`}>No members</Text>
          }
        />
      </View>
    </SafeAreaView>
  );
}
