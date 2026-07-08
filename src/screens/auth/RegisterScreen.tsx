import React, { useState } from 'react';
import {
  View,
  Text,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Alert,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '../../theme/tw';
import { RootStackParamList } from '../../types';
import { Button, Input } from '../../components/ui';
import { useRegister } from '../../hooks/useApi';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Register'>;

export function RegisterScreen({ navigation, route }: Props) {
  const inviteToken = route.params?.inviteToken;
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const register = useRegister();
  const { setAuthenticated } = useAuth();

  const handleRegister = async () => {
    if (!name || !email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters');
      return;
    }
    try {
      const result = await register.mutateAsync({
        name,
        email,
        password,
        inviteToken,
      });
      setAuthenticated(true);
      if (result.data.joinedCommunity) {
        Alert.alert(
          'Welcome!',
          `You've joined ${result.data.joinedCommunity.name}`,
        );
      }
    } catch (error) {
      Alert.alert('Registration Failed', getErrorMessage(error));
    }
  };

  return (
    <SafeAreaView style={tw`flex-1 bg-surface-950`}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={tw`flex-1`}>
        <ScrollView
          contentContainerStyle={tw`flex-grow justify-center px-6 py-8`}
          keyboardShouldPersistTaps="handled">
          <View style={tw`items-center mb-10`}>
            <Text style={tw`text-white text-3xl font-bold`}>Create Account</Text>
            {inviteToken && (
              <Text style={tw`text-primary-400 mt-2 text-center`}>
                You've been invited to join a community
              </Text>
            )}
          </View>

          <Input
            label="Full Name"
            placeholder="John Doe"
            value={name}
            onChangeText={setName}
            autoCapitalize="words"
          />
          <Input
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
          />
          <Input
            label="Password"
            placeholder="Min. 6 characters"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button
            title="Create Account"
            onPress={handleRegister}
            loading={register.isPending}
            fullWidth
          />

          <View style={tw`flex-row justify-center mt-6`}>
            <Text style={tw`text-gray-400`}>Already have an account? </Text>
            <Text
              style={tw`text-primary-400 font-semibold`}
              onPress={() => navigation.navigate('Login')}>
              Sign In
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
