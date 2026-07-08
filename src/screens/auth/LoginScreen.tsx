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
import { useLogin } from '../../hooks/useApi';
import { getErrorMessage } from '../../api/client';
import { useAuth } from '../../context/AuthContext';

type Props = NativeStackScreenProps<RootStackParamList, 'Login'>;

export function LoginScreen({ navigation }: Props) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const login = useLogin();
  const { setAuthenticated } = useAuth();

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Error', 'Please fill in all fields');
      return;
    }
    try {
      await login.mutateAsync({ email, password });
      setAuthenticated(true);
    } catch (error) {
      Alert.alert('Login Failed', getErrorMessage(error));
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
            <View style={tw`w-16 h-16 bg-primary-500 rounded-2xl items-center justify-center mb-4`}>
              <Text style={tw`text-white text-2xl font-bold`}>W</Text>
            </View>
            <Text style={tw`text-white text-3xl font-bold`}>WeSync</Text>
            <Text style={tw`text-gray-400 mt-2 text-center`}>
              Collaborate. Organize. Achieve.
            </Text>
          </View>

          <Input
            label="Email"
            placeholder="you@example.com"
            value={email}
            onChangeText={setEmail}
            keyboardType="email-address"
            autoCapitalize="none"
            autoCorrect={false}
          />
          <Input
            label="Password"
            placeholder="••••••••"
            value={password}
            onChangeText={setPassword}
            secureTextEntry
          />

          <Button
            title="Sign In"
            onPress={handleLogin}
            loading={login.isPending}
            fullWidth
          />

          <View style={tw`flex-row justify-center mt-6`}>
            <Text style={tw`text-gray-400`}>Don't have an account? </Text>
            <Text
              style={tw`text-primary-400 font-semibold`}
              onPress={() => navigation.navigate('Register', {})}>
              Sign Up
            </Text>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
