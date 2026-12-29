
import { createAuthClient } from 'better-auth/react';
import { expoClient } from '@better-auth/expo/client';
import * as SecureStore from 'expo-secure-store';
import { Platform } from 'react-native';

const baseURL =
  Platform.OS === 'web'
    ? 'http://localhost:3000'
    : process.env.EXPO_PUBLIC_API_URL!;

export const authClient = createAuthClient({
  baseURL,
  plugins: [
    expoClient({
      scheme: 'bppadi',
      storagePrefix: 'bppadi',
      storage: SecureStore,
    }),
  ],
});
