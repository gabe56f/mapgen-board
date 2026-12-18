import { MEDIA_DIR } from '$app/env/private';
import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import path from 'node:path';
import { Readable } from 'node:stream';

const TYPES: Record<string, string> = {
	'.mp4': 'video/mp4',
	'.webm': 'video/webm',
	'.mp3': 'audio/mpeg',
	'.ogg': 'audio/ogg',
	'.wav': 'audio/wav'
};

export async function serveMedia(relativePath: string, range: string | null): Promise<Response> {
	const root = path.resolve(MEDIA_DIR);
	const file = path.resolve(root, relativePath);
	const info = file.startsWith(root + path.sep) ? await stat(file).catch(() => null) : null;
	if (!info?.isFile()) return new Response('Not found', { status: 404 });

	const headers = new Headers({
		'accept-ranges': 'bytes',
		'cache-control': 'private, max-age=3600',
		'content-type': TYPES[path.extname(file).toLowerCase()] ?? 'application/octet-stream'
	});

	let start = 0;
	let end = info.size - 1;
	const match = /^bytes=(\d*)-(\d*)$/.exec(range ?? '');
	const partial = match !== null && (match[1] !== '' || match[2] !== '');
	if (partial) {
		if (match[1] === '') {
			start = Math.max(0, info.size - Number(match[2]));
		} else {
			start = Number(match[1]);
			if (match[2] !== '') end = Math.min(end, Number(match[2]));
		}
		if (start > end) {
			headers.set('content-range', `bytes */${info.size}`);
			return new Response(null, { status: 416, headers });
		}
		headers.set('content-range', `bytes ${start}-${end}/${info.size}`);
	}
	headers.set('content-length', String(end - start + 1));

	const body = info.size
		? (Readable.toWeb(createReadStream(file, { start, end })) as ReadableStream)
		: null;
	return new Response(body, { status: partial ? 206 : 200, headers });
}
