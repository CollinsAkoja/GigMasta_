import React from 'react';
import { Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BouncingLogoLoader } from '@/components/BouncingLogoLoader';

export default function OpeningTitlePreviewScreen() {
  return (
    <SafeAreaView className="flex-1 bg-gm-midnight">
      <View className="flex-1 items-center justify-center">
        <BouncingLogoLoader size={300} showTitle />
      </View>
    </SafeAreaView>
  );
}
