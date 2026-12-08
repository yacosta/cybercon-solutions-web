import type { APIRoute } from 'astro';
import {
  auth0Configured,
  createSessionToken,
  exchangeCodeForUser,
  SESSION_COOKIE,
  sessionCookieOptions,
} from '../../lib/auth0';
import { secretsEqual } from '../../lib/security';

export const prerender = false;

export const GET: APIRoute = async ({ url, cookies, redirect }) => {
  if (!auth0Configured()) {
    return redirect('/client/?error=auth0_not_configured');
  }

  const code = url.searchParams.get('code');
  const state = url.searchParams.get('state');
  const expected = cookies.get('auth0_state')?.value;
  const verifier = cookies.get('auth0_verifier')?.value;
  const stateOk = Boolean(state && expected && (await secretsEqual(state, expected)));

  cookies.delete('auth0_state', { path: '/' });
  cookies.delete('auth0_verifier', { path: '/' });

  if (!code || !verifier || !stateOk) {
    return redirect('/client/login?error=invalid_state');
  }

  try {
    const user = await exchangeCodeForUser(code, verifier);
    const token = await createSessionToken(user);
    cookies.set(SESSION_COOKIE, token, sessionCookieOptions(url.protocol === 'https:'));
    return redirect('/client/');
  } catch {
    console.error('[auth0] token exchange failed');
    return redirect('/client/login?error=exchange_failed');
  }
};
