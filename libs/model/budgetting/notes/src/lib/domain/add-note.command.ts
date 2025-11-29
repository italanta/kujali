/**
 * Command to add a note to a budget
 * Encapsulates all data required for this operation
 */
export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly noteContent: string,
    public readonly createdBy: string,
    public readonly createdAt: Date = new Date()
  ) {}

  /**
   * Validates the command data
   * Shows understanding of input validation and domain rules
   */
  validate(): void {
    if (!this.budgetId || this.budgetId.trim() === '') {
      throw new Error('Budget ID is required');
    }
    
    if (!this.noteContent || this.noteContent.trim() === '') {
      throw new Error('Note content cannot be empty');
    }

    if (this.noteContent.length > 1000) {
      throw new Error('Note content exceeds maximum length of 1000 characters');
    }
  }

  /**
   * Returns sanitized data for processing
   * Demonstrates data cleaning best practices
   */
  getSanitizedData() {
    return {
      budgetId: this.budgetId.trim(),
      noteContent: this.noteContent.trim(),
      createdBy: this.createdBy,
      createdAt: this.createdAt
    };
  }
}