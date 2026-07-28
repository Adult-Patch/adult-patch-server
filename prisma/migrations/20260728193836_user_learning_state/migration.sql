-- CreateTable
CREATE TABLE "member_onboardings" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "member_id" TEXT NOT NULL,
    "onboarding_completed" BOOLEAN NOT NULL DEFAULT false,
    "selected_situation" TEXT NOT NULL,
    "selected_interests" JSONB NOT NULL,
    "experience_level" TEXT NOT NULL,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "member_onboardings_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "members" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "member_patch_progresses" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "member_id" TEXT NOT NULL,
    "patch_id" TEXT NOT NULL,
    "current_step" INTEGER NOT NULL DEFAULT 1,
    "review_completed_at" DATETIME,
    "started_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "member_patch_progresses_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "members" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "member_patch_selections" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "member_id" TEXT NOT NULL,
    "patch_id" TEXT NOT NULL,
    "selection_type" TEXT NOT NULL,
    "choice_id" TEXT NOT NULL,
    "answered_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "member_patch_selections_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "members" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- CreateTable
CREATE TABLE "member_patch_completions" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "member_id" TEXT NOT NULL,
    "patch_id" TEXT NOT NULL,
    "mission_completed" BOOLEAN NOT NULL DEFAULT true,
    "completed_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL,
    CONSTRAINT "member_patch_completions_member_id_fkey" FOREIGN KEY ("member_id") REFERENCES "members" ("id") ON DELETE CASCADE ON UPDATE CASCADE
);

-- RedefineTables
PRAGMA defer_foreign_keys=ON;
PRAGMA foreign_keys=OFF;
CREATE TABLE "new_members" (
    "id" TEXT NOT NULL PRIMARY KEY,
    "created_at" DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updated_at" DATETIME NOT NULL
);
INSERT INTO "new_members" ("id", "created_at", "updated_at")
SELECT "id", "createdAt", "updatedAt" FROM "members";
DROP TABLE "members";
ALTER TABLE "new_members" RENAME TO "members";
PRAGMA foreign_keys=ON;
PRAGMA defer_foreign_keys=OFF;

-- CreateIndex
CREATE UNIQUE INDEX "member_onboardings_member_id_key" ON "member_onboardings"("member_id");

-- CreateIndex
CREATE UNIQUE INDEX "member_patch_progresses_member_id_patch_id_key" ON "member_patch_progresses"("member_id", "patch_id");

-- CreateIndex
CREATE UNIQUE INDEX "member_patch_selections_member_id_patch_id_selection_type_key" ON "member_patch_selections"("member_id", "patch_id", "selection_type");

-- CreateIndex
CREATE UNIQUE INDEX "member_patch_completions_member_id_patch_id_key" ON "member_patch_completions"("member_id", "patch_id");
