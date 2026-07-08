import React, { useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { SafeAreaView } from 'react-native-safe-area-context';
import tw from '../../theme/tw';
import { RootStackParamList } from '../../types';
import { Button, Input } from '../../components/ui';
import { communityColors } from '../../theme/colors';
import { useCreateCommunity } from '../../hooks/useApi';
import { getErrorMessage } from '../../api/client';

type Props = NativeStackScreenProps<RootStackParamList, 'CreateCommunity'>;

export function CreateCommunityScreen({ navigation }: Props) {
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [color, setColor] = useState(communityColors[0]);
  const createCommunity = useCreateCommunity();

  const handleCreate = async () => {
    if (!name.trim()) {
      Alert.alert('Error', 'Community name is required');
      return;
    }
    try {
      const result = await createCommunity.mutateAsync({
        name: name.trim(),
        description: description.trim() || undefined,
        color,
      });
      navigation.replace('CommunityDetail', {
        communityId: result.data.community.id,
      });
    } catch (error) {
      Alert.alert('Error', getErrorMessage(error));
    }
  };

  return (
    <SafeAreaView style={tw`flex-1 bg-surface-950`}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={tw`flex-1`}>
        <ScrollView contentContainerStyle={tw`px-5 py-4`}>
          <View style={tw`flex-row items-center mb-6`}>
            <TouchableOpacity onPress={() => navigation.goBack()} style={tw`mr-4`}>
              <Text style={tw`text-primary-400 text-base`}>← Back</Text>
            </TouchableOpacity>
            <Text style={tw`text-white text-xl font-bold`}>New Community</Text>
          </View>

          <Input
            label="Name"
            placeholder="e.g. Product Team"
            value={name}
            onChangeText={setName}
          />
          <Input
            label="Description (optional)"
            placeholder="What is this community about?"
            value={description}
            onChangeText={setDescription}
            multiline
            numberOfLines={3}
            style={tw`h-20 pt-3`}
          />

          <Text style={tw`text-gray-300 text-sm font-medium mb-3`}>Color</Text>
          <View style={tw`flex-row flex-wrap gap-3 mb-8`}>
            {communityColors.map(c => (
              <TouchableOpacity
                key={c}
                onPress={() => setColor(c)}
                style={[
                  tw`w-10 h-10 rounded-xl`,
                  { backgroundColor: c },
                  color === c && tw`border-2 border-white`,
                ]}
              />
            ))}
          </View>

          <Button
            title="Create Community"
            onPress={handleCreate}
            loading={createCommunity.isPending}
            fullWidth
          />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
