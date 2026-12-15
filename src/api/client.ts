import axios from 'axios';

const BASE_URL = process.env.EXPO_PUBLIC_API_URL ?? 'http://localhost:3000';

// TODO: replace CURRENT_USER_ID with real JWT token when auth is implemented
const CURRENT_USER_ID = '00000000-0000-0000-0000-000000000001';

export const apiClient = axios.create({
  baseURL: BASE_URL,
  headers: { 'x-user-id': CURRENT_USER_ID },
});
