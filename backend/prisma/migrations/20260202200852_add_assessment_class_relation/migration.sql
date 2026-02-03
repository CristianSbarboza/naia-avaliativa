/*
  Warnings:

  - You are about to drop the column `allowedEmails` on the `Assessment` table. All the data in the column will be lost.
  - You are about to drop the column `class` on the `Assessment` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "Assessment" DROP COLUMN "allowedEmails",
DROP COLUMN "class";

-- CreateTable
CREATE TABLE "_AssessmentToClass" (
    "A" TEXT NOT NULL,
    "B" TEXT NOT NULL
);

-- CreateIndex
CREATE UNIQUE INDEX "_AssessmentToClass_AB_unique" ON "_AssessmentToClass"("A", "B");

-- CreateIndex
CREATE INDEX "_AssessmentToClass_B_index" ON "_AssessmentToClass"("B");

-- AddForeignKey
ALTER TABLE "_AssessmentToClass" ADD CONSTRAINT "_AssessmentToClass_A_fkey" FOREIGN KEY ("A") REFERENCES "Assessment"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "_AssessmentToClass" ADD CONSTRAINT "_AssessmentToClass_B_fkey" FOREIGN KEY ("B") REFERENCES "Class"("id") ON DELETE CASCADE ON UPDATE CASCADE;
