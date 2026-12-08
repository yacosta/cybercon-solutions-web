import type { APIRoute } from 'astro';
import { auth0Configured, buildAuthorizeUrl, createPkcePair } from '../../lib/auth0';

export const prerender = false;

export const GET: APIRoute = async ({ cookies, redirect, url }) => {
  if (!auth0Configured()) {
    return redirect('/client/?error=auth0_not_configured');
  }

  const state = crypto.randomUUID();
  const { verifier, challenge } = await createPkcePair();
  const cookie = {
    httpOnly: true,
    sameSite: 'lax' as const,
    path: '/',
    secure: url.protocol === 'https:',
    maxAge: 600,
  };
  cookies.set('auth0_state', state, cookie);
  cookies.set('auth0_verifier', verifier, cookie);

  return redirect(buildAuthorizeUrl(state, challenge));
};
