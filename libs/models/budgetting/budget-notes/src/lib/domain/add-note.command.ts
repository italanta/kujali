/**
 * Command to add a note to a budget
 */
export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly content: string,
    public readonly authorId: string,
    public readonly timestamp?: Date
  ) {}
}

/**
 * Result returned after adding a note
 */
export interface AddNoteToBudgetResult {
  success: boolean;
  noteId?: string;
  message?: string;
}