-- AlterTable
ALTER TABLE "User" ADD COLUMN     "badges" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "branch" TEXT,
ALTER COLUMN "bio" SET DEFAULT '';
