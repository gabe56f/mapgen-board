import { execFileSync } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';

const root = path.join(process.env.MEDIA_DIR ?? '.data/media', 'demo');
mkdirSync(root, { recursive: true });

const models = [
	{ slug: 'demo-a', name: 'Demo model A', source: 'testsrc2' },
	{ slug: 'demo-b', name: 'Demo model B', source: 'testsrc' },
	{ slug: 'demo-c', name: 'Demo model C', source: 'smptehdbars' }
];
// Covers a full request, a partial one and one with nothing but the song.
const songs = [
	{
		slug: 'demo-1',
		tone: 330,
		request: {
			stars: 5.5,
			ar: 9,
			cs: 4,
			od: 8,
			hp: 5,
			tags: ['streams/bursts', 'jumps/wide', '-style/messy'],
			mapper: 'Monstrata'
		}
	},
	{ slug: 'demo-2', tone: 440, request: { ar: 9.3, tags: ['tech/slider tech', 'style/clean'] } },
	{ slug: 'demo-3', tone: 550, request: {} }
];
const measured = [
	{
		stars: 5.43,
		ar: 9,
		cs: 4,
		od: 8.2,
		hp: 5,
		tags: ['skillset/streams', 'streams/bursts', 'jumps/wide', 'style/clean']
	},
	{
		stars: 6.71,
		ar: 9.4,
		cs: 3.8,
		od: 9,
		hp: 6,
		tags: ['skillset/jumps', 'jumps/wide', 'jumps/cross-screen', 'style/messy', 'style/farm']
	},
	{ stars: 3.12, ar: 8, cs: 4.2, od: 6.5, hp: 4, tags: ['expression/simple'] }
];

const ffmpeg = (...args: string[]) =>
	execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });

const prompts = songs.map(({ slug, tone, request }, i) => {
	const audioFile = path.join(root, `${slug}.mp3`);
	ffmpeg('-f', 'lavfi', '-i', `sine=frequency=${tone}:beep_factor=2:duration=12`, audioFile);
	const generations = models.map((model, m) => {
		const name = `${slug}-${model.slug}.mp4`;
		const input = ['-f', 'lavfi', '-i', `${model.source}=size=640x360:rate=30`, '-i', audioFile];
		const output = ['-t', '12', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
		ffmpeg(...input, ...output, path.join(root, name));
		return { model: model.slug, video: `demo/${name}`, ...measured[m] };
	});
	return { slug, artist: 'Demo', title: `Test tone ${i + 1}`, ...request, generations };
});

const manifest = { models: models.map(({ slug, name }) => ({ slug, name })), prompts };
writeFileSync(path.join(root, 'manifest.json'), JSON.stringify(manifest, null, '\t'));
console.log(`Wrote ${path.join(root, 'manifest.json')}`);
