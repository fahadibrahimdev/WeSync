import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  TextInput,
  TextInputProps,
} from 'react-native';
import tw from '../../theme/tw';
import { colors } from '../../theme/colors';

interface ButtonProps {
  title: string;
  onPress: () => void;
  variant?: 'primary' | 'secondary' | 'danger' | 'ghost';
  loading?: boolean;
  disabled?: boolean;
  fullWidth?: boolean;
}

export function Button({
  title,
  onPress,
  variant = 'primary',
  loading,
  disabled,
  fullWidth,
}: ButtonProps) {
  const variants = {
    primary: 'bg-primary-500',
    secondary: 'bg-surface-light border border-gray-600',
    danger: 'bg-red-500',
    ghost: 'bg-transparent',
  };

  return (
    <TouchableOpacity
      onPress={onPress}
      disabled={disabled || loading}
      style={tw`rounded-xl py-3.5 px-6 items-center justify-center ${variants[variant]} ${fullWidth ? 'w-full' : ''} ${disabled ? 'opacity-50' : ''}`}>
      {loading ? (
        <ActivityIndicator color="#fff" />
      ) : (
        <Text
          style={tw`font-semibold text-base ${variant === 'ghost' ? 'text-primary-400' : 'text-white'}`}>
          {title}
        </Text>
      )}
    </TouchableOpacity>
  );
}

interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
}

export function Input({ label, error, style, ...props }: InputProps) {
  return (
    <View style={tw`mb-4`}>
      {label && (
        <Text style={tw`text-gray-300 text-sm font-medium mb-2`}>{label}</Text>
      )}
      <TextInput
        placeholderTextColor={colors.textMuted}
        style={[
          tw`bg-surface-light border border-gray-700 rounded-xl px-4 py-3.5 text-white text-base`,
          style,
        ]}
        {...props}
      />
      {error && <Text style={tw`text-red-400 text-sm mt-1`}>{error}</Text>}
    </View>
  );
}

export function Card({
  children,
  onPress,
  style,
}: {
  children: React.ReactNode;
  onPress?: () => void;
  style?: object;
}) {
  const Wrapper = onPress ? TouchableOpacity : View;
  return (
    <Wrapper
      onPress={onPress}
      style={[tw`bg-surface-light rounded-2xl p-4 border border-gray-800`, style]}
      activeOpacity={0.7}>
      {children}
    </Wrapper>
  );
}

export function Avatar({
  name,
  size = 40,
  color,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  const initials = name
    .split(' ')
    .map(n => n[0])
    .join('')
    .toUpperCase()
    .slice(0, 2);

  return (
    <View
      style={[
        tw`rounded-full items-center justify-center`,
        {
          width: size,
          height: size,
          backgroundColor: color || colors.primary,
        },
      ]}>
      <Text style={[tw`text-white font-bold`, { fontSize: size * 0.35 }]}>
        {initials}
      </Text>
    </View>
  );
}

export function Badge({
  label,
  color,
}: {
  label: string;
  color: string;
}) {
  return (
    <View style={[tw`px-2.5 py-1 rounded-full`, { backgroundColor: color + '25' }]}>
      <Text style={[tw`text-xs font-semibold`, { color }]}>{label}</Text>
    </View>
  );
}

export function EmptyState({
  icon,
  title,
  subtitle,
  action,
}: {
  icon: string;
  title: string;
  subtitle?: string;
  action?: React.ReactNode;
}) {
  return (
    <View style={tw`flex-1 items-center justify-center px-8 py-16`}>
      <Text style={tw`text-5xl mb-4`}>{icon}</Text>
      <Text style={tw`text-white text-xl font-bold text-center mb-2`}>
        {title}
      </Text>
      {subtitle && (
        <Text style={tw`text-gray-400 text-center mb-6`}>{subtitle}</Text>
      )}
      {action}
    </View>
  );
}

export function LoadingScreen() {
  return (
    <View style={tw`flex-1 items-center justify-center bg-surface-950`}>
      <ActivityIndicator size="large" color={colors.primary} />
      <Text style={tw`text-gray-400 mt-4`}>Loading...</Text>
    </View>
  );
}

export function ScreenHeader({
  title,
  subtitle,
  rightAction,
}: {
  title: string;
  subtitle?: string;
  rightAction?: React.ReactNode;
}) {
  return (
    <View style={tw`flex-row items-center justify-between mb-6`}>
      <View style={tw`flex-1`}>
        <Text style={tw`text-white text-2xl font-bold`}>{title}</Text>
        {subtitle && (
          <Text style={tw`text-gray-400 text-sm mt-1`}>{subtitle}</Text>
        )}
      </View>
      {rightAction}
    </View>
  );
}
