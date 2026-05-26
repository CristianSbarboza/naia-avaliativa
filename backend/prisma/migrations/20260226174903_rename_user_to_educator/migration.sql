-- AlterTable
ALTER TABLE `Assessment` ADD COLUMN `isActive` BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE `Question` ADD COLUMN `isAnulled` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `Student` ADD COLUMN `mustChangePassword` BOOLEAN NOT NULL DEFAULT true;
