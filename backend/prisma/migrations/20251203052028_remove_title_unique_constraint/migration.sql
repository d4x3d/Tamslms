-- DropIndex
DROP INDEX `Book_title_key` ON `Book`;

-- AlterTable
ALTER TABLE `Book` MODIFY `title` TEXT NOT NULL;
