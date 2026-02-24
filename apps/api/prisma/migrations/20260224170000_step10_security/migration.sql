-- AlterTable
ALTER TABLE "User"
ADD COLUMN     "consentRequestedAt" TIMESTAMP(3),
ADD COLUMN     "consentTokenExpiresAt" TIMESTAMP(3);

-- CreateTable
CREATE TABLE "AnonymizedDeletion" (
    "id" TEXT NOT NULL,
    "deletedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "age" INTEGER,
    "level" INTEGER NOT NULL,
    "xp" INTEGER NOT NULL,
    "completedMissions" INTEGER NOT NULL,

    CONSTRAINT "AnonymizedDeletion_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VoiceRecording" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "encryptedBlob" TEXT NOT NULL,
    "confirmed" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VoiceRecording_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "AnonymizedDeletion_deletedAt_idx" ON "AnonymizedDeletion"("deletedAt");

-- CreateIndex
CREATE INDEX "VoiceRecording_userId_createdAt_idx" ON "VoiceRecording"("userId", "createdAt");

-- CreateIndex
CREATE INDEX "VoiceRecording_confirmed_createdAt_idx" ON "VoiceRecording"("confirmed", "createdAt");

-- AddForeignKey
ALTER TABLE "VoiceRecording" ADD CONSTRAINT "VoiceRecording_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
