export const PATCH_SELECTION_TYPE = {
  SITUATION: 'SITUATION',
  REVIEW: 'REVIEW',
} as const;

export type PatchSelectionType =
  (typeof PATCH_SELECTION_TYPE)[keyof typeof PATCH_SELECTION_TYPE];
