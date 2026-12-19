import { drizzle } from 'drizzle-orm/postgres-js';
import { access, readFile } from 'node:fs/promises';
import path from 'node:path';
import postgres from 'postgres';
import * as v from 'valibot';
import { generations, models, prompts } from '../src/lib/server/schema.ts';
import knownTags from '../src/lib/server/tags.json' with { type: 'json' };

const text = v.pipe(v.string(), v.trim(), v.nonEmpty());
const attribute = v.optional(v.nullable(v.pipe(v.number(), v.minValue(0), v.maxValue(10))), null);
const metrics = {
	stars: v.optional(v.nullable(v.pipe(v.number(), v.minValue(0))), null),
	ar: attribute,
	cs: attribute,
	od: attribute,
	hp: attribute,
	tags: v.optional(v.array(text), [])
};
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
			...metrics,
			mapper: v.optional(v.nullable(text), null),
			generations: v.array(v.object({ model: text, video: text, ...metrics }))
		})
	)
});

const file = process.argv[2];
if (!file) throw new Error('Usage: npm run import -- path/to/manifest.json');
const { DATABASE_URL, MEDIA_DIR = '.data/media' } = process.env;
if (!DATABASE_URL) throw new Error('DATABASE_URL is not set');

const manifest = v.parse(Manifest, JSON.parse(await readFile(file, 'utf8')));
for (const prompt of manifest.prompts) {
	for (const { video } of prompt.generations) await access(path.join(MEDIA_DIR, video));
}

const usedTags = manifest.prompts.flatMap((p) => [
	...p.tags.map((tag) => tag.replace(/^-/, '')),
	...p.generations.flatMap((g) => g.tags)
]);
for (const tag of new Set(usedTags)) {
	if (!Object.hasOwn(knownTags, tag)) console.warn(`Tag "${tag}" has no description`);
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

		for (const { slug, generations: outputs, ...inputs } of manifest.prompts) {
			const [{ id: promptId }] = await tx
				.insert(prompts)
				.values({ slug, ...inputs })
				.onConflictDoUpdate({ target: prompts.slug, set: inputs })
				.returning({ id: prompts.id });
			for (const { model, video, ...measured } of outputs) {
				const modelId = modelIds.get(model);
				if (!modelId) throw new Error(`Prompt "${slug}" uses unknown model "${model}"`);
				await tx
					.insert(generations)
					.values({ promptId, modelId, videoPath: video, ...measured })
					.onConflictDoUpdate({
						target: [generations.promptId, generations.modelId, generations.videoPath],
						set: measured
					});
			}
		}
	});
	console.log(`Imported ${manifest.models.length} models, ${manifest.prompts.length} prompts`);
} finally {
	await client.end();
}
