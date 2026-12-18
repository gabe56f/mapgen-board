import { db } from '#lib/server/db.ts';
import { serveMedia } from '#lib/server/media.ts';
import { generations, prompts } from '#lib/server/schema.ts';
import { error } from '@sveltejs/kit';
import { eq } from 'drizzle-orm';
import * as v from 'valibot';
import type { RequestHandler } from './$types';

// Files are addressed by id because their names may reveal the model.
export const GET: RequestHandler = async ({ params, request }) => {
	const { kind, id } = params;
	if (!v.is(v.pipe(v.string(), v.uuid()), id)) error(404, 'Not found');

	let path: string | undefined;
	if (kind === 'video') {
		const [row] = await db
			.select({ path: generations.videoPath })
			.from(generations)
			.where(eq(generations.id, id));
		path = row?.path;
	} else if (kind === 'audio') {
		const [row] = await db
			.select({ path: prompts.audioPath })
			.from(prompts)
			.where(eq(prompts.id, id));
		path = row?.path;
	}
	if (!path) error(404, 'Not found');
	return serveMedia(path, request.headers.get('range'));
};
