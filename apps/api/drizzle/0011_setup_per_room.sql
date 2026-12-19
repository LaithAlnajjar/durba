-- Setting up is now per room. Every account made before this counts as set up in both rooms.
UPDATE "platform"."users" SET "setup" = '{"setUp":["prep","health"]}'::jsonb;--> statement-breakpoint
ALTER TABLE "platform"."users" ALTER COLUMN "setup" SET DEFAULT '{"setUp":[]}'::jsonb;--> statement-breakpoint
ALTER TABLE "platform"."users" ALTER COLUMN "setup" SET NOT NULL;
