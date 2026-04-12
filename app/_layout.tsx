import { Stack } from 'expo-router';
import { StatusBar } from 'react-native';

export default function RootLayout() {
  return (
    <>
      <StatusBar barStyle="dark-content" />
      <Stack>
        <Stack.Screen 
          name="index" 
          options={{ title: 'Model Setup', headerShown: false }} 
        />
        <Stack.Screen 
          name="chat" 
          options={{ title: 'Offline AI Chat', headerShown: false }} 
        />
      </Stack>
    </>
  );
}