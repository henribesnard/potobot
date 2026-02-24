-- AlterTable
ALTER TABLE "User"
ADD COLUMN     "streakBest" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "tapCount" INTEGER NOT NULL DEFAULT 0;

-- AlterTable
ALTER TABLE "Profile"
ADD COLUMN     "potobotExpressionId" TEXT,
ADD COLUMN     "potobotDanceId" TEXT,
ADD COLUMN     "potobotBackgroundId" TEXT;
