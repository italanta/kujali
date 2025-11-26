/**
 * Repository path for budget notes collection
 * @param orgId - Organization ID
 * @returns Firestore collection path
 */
export const BUDGET_NOTES_REPO = (orgId: string) => `orgs/${orgId}/budget-notes`;
