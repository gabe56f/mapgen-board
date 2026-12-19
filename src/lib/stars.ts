// The star rating spectrum used by osu!.
const spectrum: [stars: number, colour: [number, number, number]][] = [
	[0.1, [0x42, 0x90, 0xfb]],
	[1.25, [0x4f, 0xc0, 0xff]],
	[2, [0x4f, 0xff, 0xd5]],
	[2.5, [0x7c, 0xff, 0x4f]],
	[3.3, [0xf6, 0xf0, 0x5c]],
	[4.2, [0xff, 0x80, 0x68]],
	[4.9, [0xff, 0x4e, 0x6f]],
	[5.8, [0xc6, 0x45, 0xb8]],
	[6.7, [0x65, 0x63, 0xde]],
	[7.7, [0x18, 0x15, 0x8e]],
	[9, [0, 0, 0]]
];
const GAMMA = 2.2;

export function starColour(stars: number): string {
	if (stars < spectrum[0][0]) return 'rgb(170 170 170)';
	const i = spectrum.findIndex(([at]) => stars < at);
	if (i === -1) return 'rgb(0 0 0)';
	const [fromStars, from] = spectrum[i - 1];
	const [toStars, to] = spectrum[i];
	const t = (stars - fromStars) / (toStars - fromStars);
	const mixed = from.map((c, n) =>
		Math.round((c ** GAMMA * (1 - t) + to[n] ** GAMMA * t) ** (1 / GAMMA))
	);
	return `rgb(${mixed.join(' ')})`;
}

export const starTextColour = (stars: number) => (stars < 6.5 ? 'rgb(0 0 0 / 0.8)' : '#ffd966');
