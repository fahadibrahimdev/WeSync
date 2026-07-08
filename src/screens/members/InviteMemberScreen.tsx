import React, { useState } from 'react';
import {
  View,
  Text,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '../../theme/tw';
import { RootStackParamList } from '../../types';
import { Button, Input } from '../../components/ui';
import { useInviteMember } from '../../hooks/useApi';
import { getErrorMessage } from '../../api/client';

type Props = NativeStackScreenProps<RootStackParamList, 'InviteMember'>;

export function InviteMemberScreen({ navigation, route }: Props) {
  const { communityId } = route.params;
  const [email, setEmail] = useState('');
  const inviteMember = useInviteMember(communityId);

  const handleInvite = async () => {
    if (!email.trim()) {
      Alert.alert('Error', 'Email is required');
      return;
    }
    try {
      const result = await inviteMember.mutateAsync(email.trim());
      if (result.data.addedDirectly) {
        Alert.alert(
          'Member Added',
          `${result.data.member?.name} was added directly (they already have an account).`,
        );
      } else {
        const message = result.data.emailSent
          ? 'Invitation email sent successfully!'
          : `Invitation created. Share this link:\n\n${result.data.inviteLink}`;
        Alert.alert('Invitation Sent', message);
      }
      navigation.goBack();
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    }
  };

  return (
    <SafeAreaView style={tw`flex-1 bg-surface-950`}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={tw`flex-1 px-5 py-4`}>
        <View style={tw`flex-row items-center mb-8`}>
          <Text style={tw`text-white text-xl font-bold`} onPress={() => navigation.goBack()}>
            ← Invite Member
          </Text>
        </View>

        <Text style={tw`text-gray-400 mb-6`}>
          Enter the email address of the person you want to invite. They'll receive
          an invitation to join this community.
        </Text>

        <Input
          label="Email Address"
          placeholder="colleague@company.com"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />

        <Button
          title="Send Invitation"
          onPress={handleInvite}
          loading={inviteMember.isPending}
          fullWidth
        />
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
