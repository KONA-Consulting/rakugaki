CREATE TABLE IF NOT EXISTS "instance_settings" (
  "key" text PRIMARY KEY NOT NULL,
  "value" text NOT NULL,
  "updatedAt" timestamp NOT NULL DEFAULT now(),
  "updatedBy" text
);
