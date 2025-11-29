/**
 * @interface AddNoteToBudgetResult
 *
 * Represents the result of executing an AddNoteToBudgetCommand.
 * Contains information about the success or failure of the operation.
 */
export interface AddNoteToBudgetResult {
  /** Whether the operation was successful */
  success: boolean;

  /** The ID of the newly created note (if successful) */
  noteId?: string;

  /** Error message if the operation failed */
  error?: string;

  /** Additional validation errors or warnings */
  validationErrors?: string[];

  /** Timestamp when the note was created */
  createdAt?: Date;
}
