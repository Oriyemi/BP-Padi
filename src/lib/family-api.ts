
import { Platform } from 'react-native';
import { authClient } from './auth-client';

const baseURL =
  Platform.OS === 'web'
    ? 'http://localhost:3000'
    : process.env.EXPO_PUBLIC_API_URL;

async function familyRequest(
  endpoint: string,
  method = 'GET',
  body?: object,
) {
  const cookie =
    Platform.OS === 'web' ? null : await authClient.getCookie();

  const response = await fetch(`${baseURL}/api/family/${endpoint}`, {
    method,
    headers: {
      'Content-Type': 'application/json',
      ...(cookie ? { Cookie: cookie } : {}),
    },
    credentials: Platform.OS === 'web' ? 'include' : 'omit',
    ...(body ? { body: JSON.stringify(body) } : {}),
  });

  const data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || 'Family request failed.');
  }

  return data;
}

export const familyApi = {
  invite: (email: string) =>
    familyRequest('invitations', 'POST', { email }),

  getInvitations: () =>
    familyRequest('invitations'),

  acceptInvitation: (token: string) =>
    familyRequest('invitations/accept', 'POST', { token }),

  updateInvitation: (
    id: string,
    action: 'approve' | 'reject' | 'revoke',
  ) => familyRequest(`invitations/${id}`, 'PATCH', { action }),

  getMembers: () =>
    familyRequest('members'),

  getReadings: () =>
    familyRequest('readings'),

  getMedications: () =>
    familyRequest('medications'),
};
