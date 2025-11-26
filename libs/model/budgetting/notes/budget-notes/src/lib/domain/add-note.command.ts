/**
 * Command to add a note to a budget
 * 
 * Has all data required to create a new note entry
 * and is associated with a specific budget in the system.
 */
export interface AddNoteToBudgetCommand {
  /** Organization ID where the budget exists */
  orgId: string;
  
  /** Budget ID to which the note will be added */
  budgetId: string;
  
  /** Content/text of the note */
  content: string;
  
  /** ID of the user creating the note */
  authorId: string;
  
  /** Optional timestamp - defaults to current time if not provided */
  timestamp?: Date;
}

/**
 * Result returned after executing AddNoteToBudgetCommand
 */
export interface AddNoteToBudgetResult {
  /** Indicates if the operation was successful */
  success: boolean;
  
  /** ID of the created note if successful */
  noteId?: string;
  
  /** Success message */
  message?: string;
  
  /** Error message if operation failed */
  error?: string;
}