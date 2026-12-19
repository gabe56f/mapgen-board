import { db } from '#lib/server/db.ts';
import { serveMedia } from '#lib/server/media.ts';
import { generations } from '#lib/server/schema.ts';
import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import * as v from 'valibot';
import type { RequestHandler } from './$types';

// Files are addressed by id because their names may reveal the model.
export const GET: RequestHandler = async ({ params, request }) => {
	if (!v.is(v.pipe(v.string(), v.uuid()), params.id)) error(404, 'Not found');

	const [row] = await db
		.select({ path: generations.videoPath })
		.from(generations)
		.where(eq(generations.id, params.id));
	if (!row) error(404, 'Not found');
	return serveMedia(row.path, request.headers.get('range'));
};
