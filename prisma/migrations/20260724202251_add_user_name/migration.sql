-- AlterTable
ALTER TABLE "User" ADD COLUMN     "name" TEXT,
ALTER COLUMN "preferredModel" SET DEFAULT 'meta-llama/llama-3.3-70b-instruct';
