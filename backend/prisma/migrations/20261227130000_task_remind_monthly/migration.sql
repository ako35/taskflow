-- AlterTable
ALTER TABLE "Task" ADD COLUMN "remindMonthly" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN "remindMonthDay" INTEGER;
