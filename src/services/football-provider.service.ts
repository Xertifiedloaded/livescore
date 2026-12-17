import axios from 'axios';
import { env } from '../config/env';

const client = axios.create({
  baseURL: env.API_FOOTBALL_BASE_URL,
  timeout: 12000,
  headers: { 'x-apisports-key': env.API_FOOTBALL_KEY },
});

export const fetchFixtures = async (date = new Date().toISOString().slice(0, 10)) => {
  if (!env.API_FOOTBALL_KEY) throw new Error('API_FOOTBALL_KEY is not configured');
  const response = await client.get('/fixtures', {
    params: { date, timezone: env.FOOTBALL_TIMEZONE },
  });
  return response.data.response as any[];
};

export const fetchLiveFixtures = async () => {
  if (!env.API_FOOTBALL_KEY) return [];
  const response = await client.get('/fixtures', { params: { live: 'all' } });
  return response.data.response as any[];
};