CREATE TABLE "prep"."margin_notes" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"user_id" uuid NOT NULL,
	"topic" text NOT NULL,
	"chapter" text NOT NULL,
	"section" text NOT NULL,
	"quote" text NOT NULL,
	"before" text NOT NULL,
	"note" text NOT NULL,
	"at" timestamp with time zone DEFAULT now() NOT NULL
);
--> statement-breakpoint
ALTER TABLE "prep"."margin_notes" ADD CONSTRAINT "margin_notes_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "margin_notes_user_id_at_idx" ON "prep"."margin_notes" USING btree ("user_id","at");