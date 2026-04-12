import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import ChatScreen from '@/components/screens/ChatScreen';
import { AVAILABLE_MODELS } from '@/components/config/models';

export default function ChatRoute() {
  const router = useRouter();
  const { downloaded } = useLocalSearchParams<{ downloaded: string }>();

  const downloadedIds = downloaded ? downloaded.split(',') : [];
  const readyModels = AVAILABLE_MODELS.filter((model) => 
    downloadedIds.includes(model.id)
  );

  return (
    <ChatScreen 
      downloadedModels={readyModels} 
      onBack={() => router.back()} 
    />
  );
}