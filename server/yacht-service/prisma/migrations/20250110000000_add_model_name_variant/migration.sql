-- AlterTable: Add modelName and isMainModel fields to Yacht
ALTER TABLE "Yacht" ADD COLUMN IF NOT EXISTS "modelName" TEXT;
ALTER TABLE "Yacht" ADD COLUMN IF NOT EXISTS "isMainModel" BOOLEAN NOT NULL DEFAULT false;

-- Update existing yachts: set modelName to name and isMainModel to true for first yacht of each unique name
-- This assumes existing yachts are already unique models
UPDATE "Yacht" 
SET "modelName" = name, 
    "isMainModel" = true
WHERE "modelName" IS NULL;
