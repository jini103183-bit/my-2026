CREATE TABLE "result_answers" (
	"result_id" uuid NOT NULL,
	"question_key" text NOT NULL,
	"choice_keys" text[] NOT NULL,
	"note" text DEFAULT '' NOT NULL,
	CONSTRAINT "result_answers_result_question" UNIQUE("result_id","question_key")
);
--> statement-breakpoint
CREATE TABLE "result_pairs" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"result_a_id" uuid NOT NULL,
	"result_b_id" uuid NOT NULL,
	"made_by" text NOT NULL,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	CONSTRAINT "result_pairs_a_b" UNIQUE("result_a_id","result_b_id"),
	CONSTRAINT "result_pairs_a_lt_b" CHECK ("result_pairs"."result_a_id" < "result_pairs"."result_b_id"),
	CONSTRAINT "result_pairs_made_by" CHECK ("result_pairs"."made_by" in ('invite', 'link_open'))
);
--> statement-breakpoint
CREATE TABLE "results" (
	"id" uuid PRIMARY KEY DEFAULT gen_random_uuid() NOT NULL,
	"share_code" text NOT NULL,
	"owner_token_hash" text NOT NULL,
	"nickname" text NOT NULL,
	"invited_by_result_id" uuid,
	"created_at" timestamp with time zone DEFAULT now() NOT NULL,
	"expires_at" timestamp with time zone NOT NULL,
	CONSTRAINT "results_share_code_unique" UNIQUE("share_code")
);
--> statement-breakpoint
ALTER TABLE "result_answers" ADD CONSTRAINT "result_answers_result_id_results_id_fk" FOREIGN KEY ("result_id") REFERENCES "public"."results"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_pairs" ADD CONSTRAINT "result_pairs_result_a_id_results_id_fk" FOREIGN KEY ("result_a_id") REFERENCES "public"."results"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "result_pairs" ADD CONSTRAINT "result_pairs_result_b_id_results_id_fk" FOREIGN KEY ("result_b_id") REFERENCES "public"."results"("id") ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE "results" ADD CONSTRAINT "results_invited_by_result_id_results_id_fk" FOREIGN KEY ("invited_by_result_id") REFERENCES "public"."results"("id") ON DELETE set null ON UPDATE no action;