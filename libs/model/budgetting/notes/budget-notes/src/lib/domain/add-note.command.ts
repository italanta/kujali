/**
 * Command for adding a note to a specific budget.
 * Carries all the necessary data for the handler to process.
 */
export class AddNoteToBudgetCommand {
  /**
   * @param budgetId - ID of the budget to attach the note to
   * @param content - The text content of the note
   * @param authorId - ID of the user adding the note
   */
  constructor(
    public readonly budgetId: string,
    public readonly content: string,
    public readonly createdBy: string,
    public readonly createdAt: string
  ) {}
}
