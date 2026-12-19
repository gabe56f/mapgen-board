ALTER TABLE "generations" ADD COLUMN "stars" real;--> statement-breakpoint
ALTER TABLE "generations" ADD COLUMN "ar" real;--> statement-breakpoint
ALTER TABLE "generations" ADD COLUMN "cs" real;--> statement-breakpoint
ALTER TABLE "generations" ADD COLUMN "od" real;--> statement-breakpoint
ALTER TABLE "generations" ADD COLUMN "hp" real;--> statement-breakpoint
ALTER TABLE "generations" ADD COLUMN "tags" text[] DEFAULT '{}'::text[] NOT NULL;--> statement-breakpoint
ALTER TABLE "prompts" ADD COLUMN "stars" real;--> statement-breakpoint
ALTER TABLE "prompts" ADD COLUMN "ar" real;--> statement-breakpoint
ALTER TABLE "prompts" ADD COLUMN "cs" real;--> statement-breakpoint
ALTER TABLE "prompts" ADD COLUMN "od" real;--> statement-breakpoint
ALTER TABLE "prompts" ADD COLUMN "hp" real;