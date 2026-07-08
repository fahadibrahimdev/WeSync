import React from 'react';
import { View, Text, Alert } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '../../theme/tw';
import { RootStackParamList } from '../../types';
import { Button, Card, LoadingScreen } from '../../components/ui';
import { useInvitation, useAcceptInvitation } from '../../hooks/useApi';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'InviteAccept'>;

export function InviteAcceptScreen({ navigation, route }: Props) {
  const { token } = route.params;
  const { isAuthenticated } = useAuth();
  const { data: invitation, isLoading, isError } = useInvitation(token);
  const acceptInvitation = useAcceptInvitation();

  const handleAccept = async () => {
    try {
      const result = await acceptInvitation.mutateAsync(token);
      Alert.alert('Success', `You've joined ${result.data.community.name}!`);
      navigation.navigate('CommunityDetail', {
        communityId: result.data.community.id,
      });
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    }
  };

  if (isLoading) return <LoadingScreen />;

  if (isError || !invitation) {
    return (
      <SafeAreaView style={tw`flex-1 bg-surface-950 items-center justify-center px-6`}>
        <Text style={tw`text-5xl mb-4`}>😕</Text>
        <Text style={tw`text-white text-xl font-bold text-center mb-2`}>
          Invalid Invitation
        </Text>
        <Text style={tw`text-gray-400 text-center mb-6`}>
          This invitation may have expired or already been used.
        </Text>
        <Button title="Go to Login" onPress={() => navigation.navigate('Login')} />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={tw`flex-1 bg-surface-950 px-6 justify-center`}>
      <View style={tw`items-center mb-8`}>
        <Text style={tw`text-5xl mb-4`}>🎉</Text>
        <Text style={tw`text-white text-2xl font-bold text-center`}>
          You're Invited!
        </Text>
      </View>

      <Card style={tw`mb-6`}>
        <View
          style={[
            tw`w-12 h-12 rounded-xl items-center justify-center mb-3`,
            { backgroundColor: invitation.community?.color || '#6366F1' },
          ]}>
          <Text style={tw`text-white text-xl font-bold`}>
            {invitation.community?.name?.[0] || 'C'}
          </Text>
        </View>
        <Text style={tw`text-white text-xl font-bold mb-1`}>
          {invitation.community?.name}
        </Text>
        {invitation.community?.description && (
          <Text style={tw`text-gray-400 mb-3`}>
            {invitation.community.description}
          </Text>
        )}
        <Text style={tw`text-gray-500 text-sm`}>
          Invited by {invitation.invitedBy?.name}
        </Text>
        <Text style={tw`text-gray-500 text-sm mt-1`}>
          For: {invitation.email}
        </Text>
      </Card>

      {isAuthenticated ? (
        <Button
          title="Accept Invitation"
          onPress={handleAccept}
          loading={acceptInvitation.isPending}
          fullWidth
        />
      ) : (
        <>
          <Button
            title="Create Account & Join"
            onPress={() =>
              navigation.navigate('Register', { inviteToken: token })
            }
            fullWidth
          />
          <View style={tw`mt-3`}>
            <Button
              title="Sign In & Join"
              onPress={() => navigation.navigate('Login')}
              variant="secondary"
              fullWidth
            />
          </View>
        </>
      )}
    </SafeAreaView>
  );
}
