-- CreateEnum
CREATE TYPE "InitiativeStatus" AS ENUM ('PIPELINE', 'ACTIVE', 'ON_HOLD', 'COMPLETED', 'DISCONTINUED');

CREATE TYPE "MilestoneStatus" AS ENUM ('PENDING', 'COMPLETED', 'MISSED');

CREATE TYPE "PilotStatus" AS ENUM ('PLANNED', 'IN_PROGRESS', 'EVALUATING', 'SCALED', 'DISCONTINUED');

CREATE TYPE "HandoverStatus" AS ENUM ('PENDING', 'COMPLETED');

-- DropForeignKey (remove all constraints first)
ALTER TABLE "InitiativeEntry" DROP CONSTRAINT "InitiativeEntry_report_id_fkey";
ALTER TABLE "InitiativeMilestone" DROP CONSTRAINT "InitiativeMilestone_entry_id_fkey";
ALTER TABLE "InitiativeRisk" DROP CONSTRAINT "InitiativeRisk_entry_id_fkey";

-- DropTable
DROP TABLE "InitiativeEntry";

-- AlterTable InitiativeMilestone (fix columns before enum changes)
ALTER TABLE "InitiativeMilestone"
  DROP COLUMN "completed",
  DROP COLUMN "description",
  DROP COLUMN "entry_id",
  DROP COLUMN "updated_at",
  ADD COLUMN "completed_at" TIMESTAMP(3),
  ADD COLUMN "initiative_id" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "notes" TEXT,
  ADD COLUMN "status" "MilestoneStatus" NOT NULL DEFAULT 'PENDING',
  ADD COLUMN "title" TEXT NOT NULL DEFAULT '';

ALTER TABLE "InitiativeMilestone"
  ALTER COLUMN "initiative_id" DROP DEFAULT,
  ALTER COLUMN "title" DROP DEFAULT;

-- AlterTable InitiativeRisk (fix columns before enum changes)
ALTER TABLE "InitiativeRisk"
  DROP COLUMN "created_at",
  DROP COLUMN "entry_id",
  DROP COLUMN "updated_at",
  ADD COLUMN "initiative_id" TEXT NOT NULL DEFAULT '',
  ADD COLUMN "mitigation" TEXT,
  ADD COLUMN "raised_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  ADD COLUMN "raised_by_id" TEXT NOT NULL DEFAULT '';

ALTER TABLE "InitiativeRisk"
  ALTER COLUMN "initiative_id" DROP DEFAULT,
  ALTER COLUMN "raised_by_id" DROP DEFAULT;

-- CreateTable Initiative (must exist before RagStatus enum alter references it)
CREATE TABLE "Initiative" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT,
    "sponsor" TEXT NOT NULL,
    "department_owner" TEXT NOT NULL,
    "status" "InitiativeStatus" NOT NULL DEFAULT 'PIPELINE',
    "rag_status" TEXT NOT NULL DEFAULT 'ON_TRACK',
    "percent_complete" INTEGER NOT NULL DEFAULT 0,
    "start_date" TIMESTAMP(3),
    "target_date" TIMESTAMP(3),
    "actual_completion_date" TIMESTAMP(3),
    "created_by_id" TEXT NOT NULL,
    "assigned_to_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Initiative_pkey" PRIMARY KEY ("id")
);

-- CreateTable InitiativePilot
CREATE TABLE "InitiativePilot" (
    "id" TEXT NOT NULL,
    "initiative_id" TEXT,
    "title" TEXT NOT NULL,
    "objective" TEXT NOT NULL,
    "status" "PilotStatus" NOT NULL DEFAULT 'PLANNED',
    "start_date" TIMESTAMP(3),
    "end_date" TIMESTAMP(3),
    "outcome_summary" TEXT,
    "evaluation_metrics" JSONB,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InitiativePilot_pkey" PRIMARY KEY ("id")
);

-- CreateTable InitiativeHandover
CREATE TABLE "InitiativeHandover" (
    "id" TEXT NOT NULL,
    "initiative_id" TEXT NOT NULL,
    "receiving_department" TEXT NOT NULL,
    "handover_date" TIMESTAMP(3) NOT NULL,
    "notes" TEXT,
    "status" "HandoverStatus" NOT NULL DEFAULT 'PENDING',
    "signed_off_by_id" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InitiativeHandover_pkey" PRIMARY KEY ("id")
);

-- CreateTable InitiativeUpdate
CREATE TABLE "InitiativeUpdate" (
    "id" TEXT NOT NULL,
    "initiative_id" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "posted_by_id" TEXT NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "InitiativeUpdate_pkey" PRIMARY KEY ("id")
);

-- AlterEnum RagStatus
BEGIN;

-- Drop defaults on ANY column still using the old RagStatus enum before swapping
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE udt_name = 'RagStatus'
      AND column_default IS NOT NULL
      AND table_schema = 'public'
  LOOP
    EXECUTE format(
      'ALTER TABLE %I ALTER COLUMN %I DROP DEFAULT',
      r.table_name, r.column_name
    );
  END LOOP;
END $$;

CREATE TYPE "RagStatus_new" AS ENUM ('ON_TRACK', 'AT_RISK', 'DELAYED', 'COMPLETED');

-- Cast all existing columns using the old enum to the new one
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE udt_name = 'RagStatus'
      AND table_schema = 'public'
  LOOP
    EXECUTE format(
      'ALTER TABLE %I ALTER COLUMN %I TYPE "RagStatus_new" USING %I::text::"RagStatus_new"',
      r.table_name, r.column_name, r.column_name
    );
  END LOOP;
END $$;

ALTER TYPE "RagStatus" RENAME TO "RagStatus_old";
ALTER TYPE "RagStatus_new" RENAME TO "RagStatus";
DROP TYPE "RagStatus_old";
COMMIT;

-- Restore default on Initiative
ALTER TABLE "Initiative" ALTER COLUMN "rag_status" SET DEFAULT 'ON_TRACK';

-- AlterEnum RiskStatus
BEGIN;

-- Drop defaults on ANY column still using the old RiskStatus enum before swapping
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE udt_name = 'RiskStatus'
      AND column_default IS NOT NULL
      AND table_schema = 'public'
  LOOP
    EXECUTE format(
      'ALTER TABLE %I ALTER COLUMN %I DROP DEFAULT',
      r.table_name, r.column_name
    );
  END LOOP;
END $$;

CREATE TYPE "RiskStatus_new" AS ENUM ('OPEN', 'MITIGATED', 'ESCALATED');

-- Cast all existing columns using the old enum to the new one
DO $$
DECLARE
  r RECORD;
BEGIN
  FOR r IN
    SELECT table_name, column_name
    FROM information_schema.columns
    WHERE udt_name = 'RiskStatus'
      AND table_schema = 'public'
  LOOP
    EXECUTE format(
      'ALTER TABLE %I ALTER COLUMN %I TYPE "RiskStatus_new" USING %I::text::"RiskStatus_new"',
      r.table_name, r.column_name, r.column_name
    );
  END LOOP;
END $$;

ALTER TYPE "RiskStatus" RENAME TO "RiskStatus_old";
ALTER TYPE "RiskStatus_new" RENAME TO "RiskStatus";
DROP TYPE "RiskStatus_old";
COMMIT;

-- Restore default on InitiativeRisk
ALTER TABLE "InitiativeRisk" ALTER COLUMN "status" SET DEFAULT 'OPEN';

-- CreateIndex
CREATE UNIQUE INDEX "InitiativeHandover_initiative_id_key" ON "InitiativeHandover"("initiative_id");

-- AddForeignKey
ALTER TABLE "Initiative" ADD CONSTRAINT "Initiative_created_by_id_fkey" FOREIGN KEY ("created_by_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "Initiative" ADD CONSTRAINT "Initiative_assigned_to_id_fkey" FOREIGN KEY ("assigned_to_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "InitiativeMilestone" ADD CONSTRAINT "InitiativeMilestone_initiative_id_fkey" FOREIGN KEY ("initiative_id") REFERENCES "Initiative"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InitiativeRisk" ADD CONSTRAINT "InitiativeRisk_initiative_id_fkey" FOREIGN KEY ("initiative_id") REFERENCES "Initiative"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InitiativeRisk" ADD CONSTRAINT "InitiativeRisk_raised_by_id_fkey" FOREIGN KEY ("raised_by_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
ALTER TABLE "InitiativePilot" ADD CONSTRAINT "InitiativePilot_initiative_id_fkey" FOREIGN KEY ("initiative_id") REFERENCES "Initiative"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "InitiativeHandover" ADD CONSTRAINT "InitiativeHandover_initiative_id_fkey" FOREIGN KEY ("initiative_id") REFERENCES "Initiative"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InitiativeHandover" ADD CONSTRAINT "InitiativeHandover_signed_off_by_id_fkey" FOREIGN KEY ("signed_off_by_id") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
ALTER TABLE "InitiativeUpdate" ADD CONSTRAINT "InitiativeUpdate_initiative_id_fkey" FOREIGN KEY ("initiative_id") REFERENCES "Initiative"("id") ON DELETE CASCADE ON UPDATE CASCADE;
ALTER TABLE "InitiativeUpdate" ADD CONSTRAINT "InitiativeUpdate_posted_by_id_fkey" FOREIGN KEY ("posted_by_id") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;