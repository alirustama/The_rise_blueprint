ALTER TYPE "UserRole" ADD VALUE 'MEMBER';

ALTER TABLE "StorySubmission"
ADD COLUMN "submitterId" TEXT;

CREATE INDEX "StorySubmission_submitterId_idx"
ON "StorySubmission"("submitterId");

ALTER TABLE "StorySubmission"
ADD CONSTRAINT "StorySubmission_submitterId_fkey"
FOREIGN KEY ("submitterId") REFERENCES "User"("id")
ON DELETE SET NULL ON UPDATE CASCADE;
