CREATE SCHEMA "prep";
--> statement-breakpoint
CREATE TABLE "prep"."attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"result" text NOT NULL,
	"confidence" smallint,
	"minutes" smallint
);
--> statement-breakpoint
CREATE TABLE "prep"."chapter_reading" (
	"user_id" uuid NOT NULL,
	"topic" text NOT NULL,
	"chapter" text NOT NULL,
	"sections" text[] DEFAULT '{}' NOT NULL,
	"last_read_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "chapter_reading_user_id_topic_chapter_pk" PRIMARY KEY("user_id","topic","chapter")
);
--> statement-breakpoint
CREATE TABLE "prep"."problem_notes" (
	"user_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"starred" boolean DEFAULT false NOT NULL,
	"notes" text DEFAULT '' NOT NULL,
	CONSTRAINT "problem_notes_user_id_slug_pk" PRIMARY KEY("user_id","slug")
);
--> statement-breakpoint
ALTER TABLE "prep"."attempts" ADD CONSTRAINT "attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prep"."chapter_reading" ADD CONSTRAINT "chapter_reading_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "prep"."problem_notes" ADD CONSTRAINT "problem_notes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "attempts_user_id_at_idx" ON "prep"."attempts" USING btree ("user_id","at");