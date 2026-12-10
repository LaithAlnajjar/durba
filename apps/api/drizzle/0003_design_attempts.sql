CREATE TABLE "prep"."design_attempts" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"slug" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL,
	"minutes" smallint,
	"scores" jsonb NOT NULL,
	"notes" text DEFAULT '' NOT NULL
);
--> statement-breakpoint
ALTER TABLE "prep"."design_attempts" ADD CONSTRAINT "design_attempts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "design_attempts_user_id_at_idx" ON "prep"."design_attempts" USING btree ("user_id","at");