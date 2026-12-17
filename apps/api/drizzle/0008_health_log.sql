CREATE SCHEMA "health";
--> statement-breakpoint
CREATE TABLE "health"."exercises" (
	"user_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"name" text NOT NULL,
	"other_names" text[] NOT NULL,
	"muscles" text[] NOT NULL,
	"equipment" text NOT NULL,
	"unit" text NOT NULL,
	"step" numeric NOT NULL,
	"rep_min" smallint NOT NULL,
	"rep_max" smallint NOT NULL,
	"hidden" boolean NOT NULL,
	CONSTRAINT "exercises_user_id_id_pk" PRIMARY KEY("user_id","id")
);
--> statement-breakpoint
CREATE TABLE "health"."plans" (
	"user_id" uuid PRIMARY KEY NOT NULL,
	"per_week" smallint,
	"workouts" jsonb NOT NULL
);
--> statement-breakpoint
CREATE TABLE "health"."weigh_ins" (
	"user_id" uuid NOT NULL,
	"date" date NOT NULL,
	"kg" numeric(5, 2) NOT NULL,
	CONSTRAINT "weigh_ins_user_id_date_pk" PRIMARY KEY("user_id","date")
);
--> statement-breakpoint
CREATE TABLE "health"."workouts" (
	"user_id" uuid NOT NULL,
	"id" uuid NOT NULL,
	"plan_workout_id" uuid,
	"name" text NOT NULL,
	"started_at" timestamp with time zone NOT NULL,
	"finished_at" timestamp with time zone NOT NULL,
	"exercises" jsonb NOT NULL,
	CONSTRAINT "workouts_user_id_id_pk" PRIMARY KEY("user_id","id")
);
--> statement-breakpoint
ALTER TABLE "health"."exercises" ADD CONSTRAINT "exercises_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health"."plans" ADD CONSTRAINT "plans_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health"."weigh_ins" ADD CONSTRAINT "weigh_ins_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "health"."workouts" ADD CONSTRAINT "workouts_user_id_users_id_fk" FOREIGN KEY ("user_id") REFERENCES "platform"."users"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
CREATE INDEX "workouts_user_id_started_at_idx" ON "health"."workouts" USING btree ("user_id","started_at");