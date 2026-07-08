import React from 'react';
import { View, Text, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '../theme/tw';
import { Avatar, Button, Card, LoadingScreen, ScreenHeader } from '../components/ui';
import { useCurrentUser, useLogout } from '../hooks/useApi';
import { useAuth } from '../context/AuthContext';

export function ProfileScreen() {
  const { data: user, isLoading } = useCurrentUser();
  const logout = useLogout();
  const { setAuthenticated } = useAuth();

  const handleLogout = () => {
    Alert.alert('Sign Out', 'Are you sure you want to sign out?', [
      { text: 'Cancel', style: 'cancel' },
      {
        text: 'Sign Out',
        style: 'destructive',
        onPress: async () => {
          await logout.mutateAsync();
          setAuthenticated(false);
        },
      },
    ]);
  };

  if (isLoading) return <LoadingScreen />;

  return (
    <SafeAreaView style={tw`flex-1 bg-surface-950`} edges={['top']}>
      <View style={tw`flex-1 px-5 pt-4`}>
        <ScreenHeader title="Profile" subtitle="Your account" />

        <Card style={tw`items-center py-8 mb-6`}>
          <Avatar name={user?.name || 'U'} size={80} />
          <Text style={tw`text-white text-xl font-bold mt-4`}>{user?.name}</Text>
          <Text style={tw`text-gray-400 mt-1`}>{user?.email}</Text>
          <Text style={tw`text-gray-500 text-sm mt-3`}>
            Member since{' '}
            {user?.createdAt
              ? new Date(user.createdAt).toLocaleDateString()
              : '—'}
          </Text>
        </Card>

        <Card style={tw`mb-6`}>
          <Text style={tw`text-white font-semibold mb-2`}>About WeSync</Text>
          <Text style={tw`text-gray-400 text-sm leading-5`}>
            A modern task management app for teams. Create communities, invite
            members, assign tasks, and track progress with powerful filters —
            all in one place.
          </Text>
        </Card>

        <Button
          title="Sign Out"
          onPress={handleLogout}
          variant="danger"
          fullWidth
          loading={logout.isPending}
        />
      </View>
    </SafeAreaView>
  );
}
