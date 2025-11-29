/**
 * @class AddNoteToBudgetCommand
 *
 * Command that encapsulates all data required to add a note to a budget.
 * Follows the CQRS (Command Query Responsibility Segregation) pattern.
 *
 * This command represents the intent to create a new note associated with
 * a specific budget within an organization.
 */
export class AddNoteToBudgetCommand {
  /**
   * Creates an instance of AddNoteToBudgetCommand
   *
   * @param orgId - The ID of the organization
   * @param budgetId - The ID of the budget to attach the note to
   * @param content - The content/body of the note
   * @param author - The user creating the note (display name or email)
   * @param title - Optional title for the note
   * @param isPinned - Whether the note should be pinned (defaults to false)
   */
  constructor(
    public readonly orgId: string,
    public readonly budgetId: string,
    public readonly content: string,
    public readonly author: string,
    public readonly title?: string,
    public readonly isPinned: boolean = false
  ) {}

  /**
   * Validates the command data
   * @returns An array of validation error messages (empty if valid)
   */
  validate(): string[] {
    const errors: string[] = [];

    if (!this.orgId || this.orgId.trim() === '') {
      errors.push('Organization ID is required');
    }

    if (!this.budgetId || this.budgetId.trim() === '') {
      errors.push('Budget ID is required');
    }

    if (!this.content || this.content.trim() === '') {
      errors.push('Note content cannot be empty');
    }

    if (!this.author || this.author.trim() === '') {
      errors.push('Author is required');
    }

    if (this.content && this.content.length > 5000) {
      errors.push('Note content cannot exceed 5000 characters');
    }

    if (this.title && this.title.length > 200) {
      errors.push('Note title cannot exceed 200 characters');
    }

    return errors;
  }

  /**
   * Checks if the command is valid
   * @returns true if the command passes all validation rules
   */
  isValid(): boolean {
    return this.validate().length === 0;
  }
}
