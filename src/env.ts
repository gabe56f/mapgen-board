import { defineEnvVars } from '@sveltejs/kit/env';
import * as v from 'valibot';

const optional = (value: string | undefined) => value || undefined;

export const variables = defineEnvVars({
	DATABASE_URL: {
		description: 'Postgres connection string',
		schema: v.pipe(v.string(), v.startsWith('postgres'))
	},
	MEDIA_DIR: {
		description: 'Root folder for song audio and rendered videos',
		schema: v.optional(v.string(), '.data/media')
	},
	OSU_CLIENT_ID: { description: 'osu! OAuth client id', schema: optional },
	OSU_CLIENT_SECRET: { description: 'osu! OAuth client secret', schema: optional }
});
