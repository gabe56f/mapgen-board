import { OSU_CLIENT_ID, OSU_CLIENT_SECRET } from '$app/env/private';
import type { Cookies } from '@sveltejs/kit';
import { and, eq, gt } from 'drizzle-orm';
import { createHash, randomBytes } from 'node:crypto';
import * as v from 'valibot';
import { db } from './db.ts';
import { sessions, users } from './schema.ts';

const SESSION_COOKIE = 'session';
const VOTER_COOKIE = 'voter';
const DAY = 60 * 60 * 24;
const SESSION_DAYS = 30;

const OSU = 'https://osu.ppy.sh';

export const osuClient =
	OSU_CLIENT_ID && OSU_CLIENT_SECRET ? { id: OSU_CLIENT_ID, secret: OSU_CLIENT_SECRET } : null;

const hash = (token: string) => createHash('sha256').update(token).digest('hex');

export function getVoterId(cookies: Cookies): string {
	const existing = cookies.get(VOTER_COOKIE);
	if (v.is(v.pipe(v.string(), v.uuid()), existing)) return existing;

	const id = crypto.randomUUID();
	cookies.set(VOTER_COOKIE, id, { path: '/', maxAge: DAY * 365 });
	return id;
}

export async function getUser(cookies: Cookies): Promise<App.Locals['user']> {
	const token = cookies.get(SESSION_COOKIE);
	if (!token) return null;
	const [user] = await db
		.select({ id: users.id, username: users.username, avatarUrl: users.avatarUrl })
		.from(sessions)
		.innerJoin(users, eq(users.id, sessions.userId))
		.where(and(eq(sessions.id, hash(token)), gt(sessions.expiresAt, new Date())));
	return user ?? null;
}

export async function signIn(cookies: Cookies, user: typeof users.$inferInsert) {
	await db
		.insert(users)
		.values(user)
		.onConflictDoUpdate({
			target: users.id,
			set: { username: user.username, avatarUrl: user.avatarUrl }
		});

	const token = randomBytes(32).toString('base64url');
	const maxAge = DAY * SESSION_DAYS;
	await db.insert(sessions).values({
		id: hash(token),
		userId: user.id,
		expiresAt: new Date(Date.now() + maxAge * 1000)
	});
	cookies.set(SESSION_COOKIE, token, { path: '/', maxAge });
}

export async function signOut(cookies: Cookies) {
	const token = cookies.get(SESSION_COOKIE);
	if (token) await db.delete(sessions).where(eq(sessions.id, hash(token)));
	cookies.delete(SESSION_COOKIE, { path: '/' });
}

export function osuAuthorizeUrl(clientId: string, redirectUri: string, state: string): string {
	const params = new URLSearchParams({
		client_id: clientId,
		redirect_uri: redirectUri,
		response_type: 'code',
		scope: 'identify',
		state
	});
	return `${OSU}/oauth/authorize?${params}`;
}

const TokenResponse = v.object({ access_token: v.string() });
const MeResponse = v.object({ id: v.number(), username: v.string(), avatar_url: v.string() });

export async function fetchOsuUser(
	client: NonNullable<typeof osuClient>,
	code: string,
	redirectUri: string
): Promise<typeof users.$inferInsert> {
	const tokenResponse = await fetch(`${OSU}/oauth/token`, {
		method: 'POST',
		headers: { accept: 'application/json' },
		body: new URLSearchParams({
			client_id: client.id,
			client_secret: client.secret,
			code,
			grant_type: 'authorization_code',
			redirect_uri: redirectUri
		})
	});
	if (!tokenResponse.ok) throw new Error(`osu! token request failed: ${tokenResponse.status}`);
	const { access_token } = v.parse(TokenResponse, await tokenResponse.json());

	const meResponse = await fetch(`${OSU}/api/v2/me`, {
		headers: { accept: 'application/json', authorization: `Bearer ${access_token}` }
	});
	if (!meResponse.ok) throw new Error(`osu! profile request failed: ${meResponse.status}`);
	const me = v.parse(MeResponse, await meResponse.json());
	return { id: me.id, username: me.username, avatarUrl: me.avatar_url };
}
