import { readFile, writeFile } from 'node:fs/promises';
import * as v from 'valibot';

const Source = v.object({
	tags: v.array(v.object({ name: v.string(), description: v.string() }))
});

const file = process.argv[2];
if (!file) throw new Error('Usage: npm run tags -- path/to/unified_tags.json');

const { tags } = v.parse(Source, JSON.parse(await readFile(file, 'utf8')));
const descriptions = Object.fromEntries(tags.map((t) => [t.name, t.description]));
await writeFile('src/lib/server/tags.json', JSON.stringify(descriptions, null, '\t') + '\n');
console.log(`Wrote ${tags.length} tag descriptions`);
