import EmbeddedPostgres from 'embedded-postgres';
import { existsSync } from 'node:fs';

const port = 5433;
const databaseDir = '.data/postgres';
const server = new EmbeddedPostgres({
	databaseDir,
	port,
	user: 'postgres',
	password: 'postgres',
	persistent: true,
	initdbFlags: ['--encoding=UTF8', '--locale=C'],
	postgresFlags: ['-h', '127.0.0.1'],
	onLog: () => {}
});

if (!existsSync(`${databaseDir}/PG_VERSION`)) await server.initialise();
await server.start();

console.log(
	`Postgres on postgres://postgres:postgres@127.0.0.1:${port}/postgres`
);

async function stop() {
	await server.stop();
	process.exit(0);
}
process.on('SIGINT', () => void stop());
process.on('SIGTERM', () => void stop());
