import React from 'react';
import { View, Text } from 'react-native';

export default function ProfileScreen() {
  return (
    <View className="flex-1 bg-background justify-center items-center">
      <Text className="text-2xl text-textPrimary font-bold">
        👤 Profil
      </Text>
      <Text className="text-base text-textSecondary mt-2">
        En construction...
      </Text>
    </View>
  );
}