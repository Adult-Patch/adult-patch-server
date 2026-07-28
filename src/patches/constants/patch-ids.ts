export const PATCH_IDS = [
  'laundry-basics',
  'microwave-container',
  'move-in-report',
  'rental-contract-check',
  'payslip-basics',
  'card-payment-date',
  'work-question',
  'mistake-report',
  'suspicious-message',
  'lost-card',
] as const;

export type PatchId = (typeof PATCH_IDS)[number];

export function isPatchId(value: string): value is PatchId {
  return PATCH_IDS.some((patchId) => patchId === value);
}
