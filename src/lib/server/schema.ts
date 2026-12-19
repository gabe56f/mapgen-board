import { sql } from 'drizzle-orm';
import {
	boolean,
	index,
	integer,
	pgEnum,
	pgTable,
	real,
	text,
	timestamp,
	unique,
	uuid
} from 'drizzle-orm/pg-core';

const createdAt = () => timestamp({ withTimezone: true }).notNull().defaultNow();

const tagNames = () =>
	text()
		.array()
		.notNull()
		.default(sql`'{}'::text[]`);

// Requested values on a prompt, measured values on a generation.
const difficulty = () => ({ stars: real(), ar: real(), cs: real(), od: real(), hp: real() });

export const outcome = pgEnum('outcome', ['left', 'right', 'both_bad']);

export const models = pgTable('models', {
	id: uuid().primaryKey().defaultRandom(),
	slug: text().notNull().unique(),
	name: text().notNull(),
	url: text(),
	active: boolean().notNull().default(true),
	createdAt: createdAt()
});

export const prompts = pgTable('prompts', {
	id: uuid().primaryKey().defaultRandom(),
	slug: text().notNull().unique(),
	artist: text().notNull(),
	title: text().notNull(),
	tags: tagNames(),
	mapper: text(),
	...difficulty(),
	createdAt: createdAt()
});

export const generations = pgTable(
	'generations',
	{
		id: uuid().primaryKey().defaultRandom(),
		promptId: uuid()
			.notNull()
			.references(() => prompts.id, { onDelete: 'cascade' }),
		modelId: uuid()
			.notNull()
			.references(() => models.id, { onDelete: 'cascade' }),
		videoPath: text().notNull(),
		...difficulty(),
		tags: tagNames(),
		createdAt: createdAt()
	},
	(t) => [unique().on(t.promptId, t.modelId, t.videoPath)]
);

export const users = pgTable('users', {
	id: integer().primaryKey(),
	username: text().notNull(),
	avatarUrl: text().notNull(),
	createdAt: createdAt()
});

export const sessions = pgTable('sessions', {
	id: text().primaryKey(),
	userId: integer()
		.notNull()
		.references(() => users.id, { onDelete: 'cascade' }),
	expiresAt: timestamp({ withTimezone: true }).notNull()
});

export const battles = pgTable(
	'battles',
	{
		id: uuid().primaryKey().defaultRandom(),
		leftId: uuid()
			.notNull()
			.references(() => generations.id, { onDelete: 'cascade' }),
		rightId: uuid()
			.notNull()
			.references(() => generations.id, { onDelete: 'cascade' }),
		voterId: uuid().notNull(),
		userId: integer().references(() => users.id, { onDelete: 'set null' }),
		outcome: outcome(),
		createdAt: createdAt(),
		votedAt: timestamp({ withTimezone: true })
	},
	(t) => [index().on(t.voterId)]
);
