import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import tw from '../theme/tw';
import { RootStackParamList } from '../types';
import { useAuth } from '../context/AuthContext';
import { LoadingScreen } from '../components/ui';
import { LoginScreen } from '../screens/auth/LoginScreen';
import { RegisterScreen } from '../screens/auth/RegisterScreen';
import { InviteAcceptScreen } from '../screens/auth/InviteAcceptScreen';
import { MainTabs } from './MainTabs';
import { CommunityDetailScreen } from '../screens/communities/CommunityDetailScreen';
import { CreateCommunityScreen } from '../screens/communities/CreateCommunityScreen';
import { CreateTaskScreen } from '../screens/tasks/CreateTaskScreen';
import { TaskDetailScreen } from '../screens/tasks/TaskDetailScreen';
import { ArchiveScreen } from '../screens/tasks/ArchiveScreen';
import { MembersScreen } from '../screens/members/MembersScreen';
import { InviteMemberScreen } from '../screens/members/InviteMemberScreen';

const Stack = createNativeStackNavigator<RootStackParamList>();

export function AppNavigator() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <LoadingScreen />;
  }

  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: '#0B0F19' },
          animation: 'slide_from_right',
        }}>
        {!isAuthenticated ? (
          <>
            <Stack.Screen name="Login" component={LoginScreen} />
            <Stack.Screen name="Register" component={RegisterScreen} />
            <Stack.Screen name="InviteAccept" component={InviteAcceptScreen} />
          </>
        ) : (
          <>
            <Stack.Screen name="Main" component={MainTabs} />
            <Stack.Screen name="CommunityDetail" component={CommunityDetailScreen} />
            <Stack.Screen name="CreateCommunity" component={CreateCommunityScreen} />
            <Stack.Screen name="CreateTask" component={CreateTaskScreen} />
            <Stack.Screen name="TaskDetail" component={TaskDetailScreen} />
            <Stack.Screen name="Archive" component={ArchiveScreen} />
            <Stack.Screen name="Members" component={MembersScreen} />
            <Stack.Screen name="InviteMember" component={InviteMemberScreen} />
            <Stack.Screen name="InviteAccept" component={InviteAcceptScreen} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}
