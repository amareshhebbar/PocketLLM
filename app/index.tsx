import React from 'react';
import { useRouter } from 'expo-router';
import SetupScreen from '@/components/screens/SetupScreen';
import { AIModel } from '@/components/config/models';

export default function IndexScreen() {
  const router = useRouter();

  const handleProceedToChat = (downloadedModels: AIModel[]) => {
    const modelIds = downloadedModels.map((m) => m.id).join(',');
    
    router.push({
      pathname: '/chat',
      params: { downloaded: modelIds },
    });
  };

  return <SetupScreen onProceedToChat={handleProceedToChat} />;
}