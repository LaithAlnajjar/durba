CREATE TABLE "health"."check_ins" (
	"user_id" uuid NOT NULL,
	"date" date NOT NULL,
	"suggested" integer,
	"reason" text NOT NULL,
	"maintenance" integer,
	"decision" text NOT NULL,
	"kcal" integer,
	"unusual" boolean NOT NULL,
	"note" text NOT NULL,
	CONSTRAINT "check_ins_user_id_date_pk" PRIMARY KEY("user_id","date")
);
--> statement-breakpoint
CREATE TABLE "health"."days" (
	"user_id" uuid NOT NULL,
	"date" date NOT NULL,
	"closed" text,
	"not_fasting" boolean NOT NULL,
	CONSTRAINT "days_user_id_date_pk" PRIMARY KEY("user_id","date")
);
--> statement-breakpoint
CREATE TABLE "health"."food_entries" (
	"user_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"date" date NOT NULL,
	"meal" text NOT NULL,
	"name" text NOT NULL,
	"food_id" uuid,
	"grams" numeric,
	"nutrients" jsonb NOT NULL,
	"estimate" jsonb,
	"size" text,
	"logged_at" timestamp with time zone NOT NULL,
	CONSTRAINT "food_entries_user_id_id_pk" PRIMARY KEY("user_id","id")
);
--> statement-breakpoint
CREATE TABLE "health"."foods" (
	"user_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"name" text NOT NULL,
	"brand" text NOT NULL,
	"barcode" text,
	"source" text NOT NULL,
	"source_id" text,
	"per_100g" jsonb NOT NULL,
	"servings" jsonb NOT NULL,
	"recipe" jsonb,
	"hidden" boolean NOT NULL,
	CONSTRAINT "foods_user_id_id_pk" PRIMARY KEY("user_id","id")
);
--> statement-breakpoint
CREATE TABLE "health"."phases" (
	"user_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"goal" text NOT NULL,
	"start" date NOT NULL,
	"end" date,
	"target_kg" numeric(5, 2),
	"rate_per_week" numeric NOT NULL,
	"protein_per_kg" numeric NOT NULL,
	"note" text NOT NULL,
	CONSTRAINT "phases_user_id_id_pk" PRIMARY KEY("user_id","id")
);
--> statement-breakpoint
CREATE TABLE "health"."runs" (
	"user_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"km" numeric NOT NULL,
	"seconds" integer NOT NULL,
	"feel" smallint NOT NULL,
	"note" text NOT NULL,
	CONSTRAINT "runs_user_id_id_pk" PRIMARY KEY("user_id","id")
);
--> statement-breakpoint
CREATE TABLE "health"."settings" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"value" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "health"."waists" (
	"user_id" uuid NOT NULL,
	"date" date NOT NULL,
	"cm" numeric(4, 1) NOT NULL,
	CONSTRAINT "waists_user_id_date_pk" PRIMARY KEY("user_id","date")
);
--> statement-breakpoint
ALTER TABLE "health"."check_ins" ADD CONSTRAINT "check_ins_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health"."days" ADD CONSTRAINT "days_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health"."food_entries" ADD CONSTRAINT "food_entries_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health"."foods" ADD CONSTRAINT "foods_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health"."phases" ADD CONSTRAINT "phases_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health"."runs" ADD CONSTRAINT "runs_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health"."settings" ADD CONSTRAINT "settings_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health"."waists" ADD CONSTRAINT "waists_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "food_entries_user_id_date_idx" ON "health"."food_entries" USING btree ("user_id","date");