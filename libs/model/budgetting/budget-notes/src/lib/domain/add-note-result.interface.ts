/**
 * Result returned after successfully adding a note to a budget
 */
export interface AddNoteToBudgetResult {
  /** ID of the created note */
  noteId: string;

  /** Success status */
  success: boolean;

  /** Optional message */
  message?: string;
}
