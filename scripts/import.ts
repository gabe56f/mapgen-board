import { drizzle } from 'drizzle-orm/postgres-js';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import postgres from 'postgres';
import * as v from 'valibot';
import { generations, models, prompts } from '../src/lib/server/schema.ts';

const text = v.pipe(v.string(), v.trim(), v.nonEmpty());
const Manifest = v.object({
	models: v.array(
		v.object({
			slug: text,
			name: text,
			url: v.optional(v.pipe(v.string(), v.regex(/^https?:\/\//))),
			active: v.optional(v.boolean(), true)
		})
	),
	prompts: v.array(
		v.object({
			slug: text,
			artist: text,
			title: text,
			tags: v.array(text),
			mapper: v.optional(text),
			audio: text,
			generations: v.array(v.object({ model: text, video: text }))
		})
	)
});

const file = process.argv[2];
if (!file) throw new Error('Usage: npm run import -- path/to/manifest.json');
const { DATABASE_URL, MEDIA_DIR = '.data/media' } = process.env;
if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');

const manifest = v.parse(Manifest, JSON.parse(await readFile(file, 'utf8')));
for (const prompt of manifest.prompts) {
	for (const media of [prompt.audio, ...prompt.generations.map((g) => g.video)]) {
		await access(path.join(MEDIA_DIR, media));
	}
}

const client = postgres(DATABASE_URL);
const db = drizzle(client, { casing: 'snake_case' });
try {
	await db.transaction(async (tx) => {
		for (const { slug, name, url = null, active } of manifest.models) {
			await tx
				.insert(models)
				.values({ slug, name, url, active })
				.onConflictDoUpdate({ target: models.slug, set: { name, url, active } });
		}
		const rows = await tx.select({ id: models.id, slug: models.slug }).from(models);
		const modelIds = new Map(rows.map((m) => [m.slug, m.id]));

		for (const { slug, artist, title, tags, mapper = null, audio, ...prompt } of manifest.prompts) {
			const values = { artist, title, tags, mapper, audioPath: audio };
			const [{ id: promptId }] = await tx
				.insert(prompts)
				.values({ slug, ...values })
				.onConflictDoUpdate({ target: prompts.slug, set: values })
				.returning({ id: prompts.id });
			for (const { model, video } of prompt.generations) {
				const modelId = modelIds.get(model);
				if (!modelId) throw new Error(`Prompt "${slug}" uses unknown model "${model}"`);
				await tx
					.insert(generations)
					.values({ promptId, modelId, videoPath: video })
					.onConflictDoNothing();
			}
		}
	});
	console.log(`Imported ${manifest.models.length} models, ${manifest.prompts.length} prompts`);
} finally {
	await client.end();
}
