import { supabase } from './supabase';

let cachedUsers = null;
let cachedAt = 0;
let latestRequest = 0;

export async function getContacts(force = false) {
  if (!force && cachedUsers && Date.now() - cachedAt < 30000) {
    return { data: cachedUsers, source: 'Cache' };
  }

  const request = ++latestRequest;

  for (let attempt = 1; attempt <= 3; attempt++) {
    const { data, error, status } = await supabase
      .from('contacts')
      .select('*')
      .order('id');

    if (!error) {
      if (request === latestRequest) {
        cachedUsers = data;
        cachedAt = Date.now();
      }
      return { data, source: 'Database' };
    }

    const retryable = status === 0 || status === 429 || status >= 500;
    if (!retryable || attempt === 3) {
      return { error };
    }

    await new Promise(resolve => setTimeout(resolve, attempt * 1500));
  }
}