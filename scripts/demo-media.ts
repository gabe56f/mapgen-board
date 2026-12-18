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
const songs = [
	{ slug: 'demo-1', tone: 330, tags: ['streams/bursts', 'jumps/wide', '-style/messy'] },
	{ slug: 'demo-2', tone: 440, tags: ['tech/slider tech', 'style/clean'], mapper: 'Monstrata' }
];

const ffmpeg = (...args: string[]) =>
	execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...args], { stdio: 'inherit' });

const prompts = songs.map(({ slug, tone, tags, mapper }, i) => {
	const audio = `demo/${slug}.mp3`;
	const audioFile = path.join(root, `${slug}.mp3`);
	ffmpeg('-f', 'lavfi', '-i', `sine=frequency=${tone}:beep_factor=2:duration=12`, audioFile);
	const generations = models.map((model) => {
		const name = `${slug}-${model.slug}.mp4`;
		const input = ['-f', 'lavfi', '-i', `${model.source}=size=640x360:rate=30`, '-i', audioFile];
		const output = ['-t', '12', '-pix_fmt', 'yuv420p', '-movflags', '+faststart'];
		ffmpeg(...input, ...output, path.join(root, name));
		return { model: model.slug, video: `demo/${name}` };
	});
	return { slug, artist: 'Demo', title: `Test tone ${i + 1}`, tags, mapper, audio, generations };
});

const manifest = { models: models.map(({ slug, name }) => ({ slug, name })), prompts };
writeFileSync(path.join(root, 'manifest.json'), JSON.stringify(manifest, null, '\t'));
console.log(`Wrote ${path.join(root, 'manifest.json')}`);
