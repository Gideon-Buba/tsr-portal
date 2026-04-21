/*
  Warnings:

  - The `rag_status` column on the `Initiative` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "Initiative" DROP COLUMN "rag_status",
ADD COLUMN     "rag_status" "RagStatus" NOT NULL DEFAULT 'ON_TRACK',
ALTER COLUMN "updated_at" DROP DEFAULT;

-- AlterTable
ALTER TABLE "InitiativePilot" ALTER COLUMN "updated_at" DROP DEFAULT;
