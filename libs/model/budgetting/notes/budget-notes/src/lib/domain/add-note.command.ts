export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly content: string,
    public readonly authorId: string,
    public readonly timestamp: Date = new Date()
  ) {
    if (!budgetId || budgetId.trim() === '') {
      throw new Error('Budget ID is required');
    }
    if (!authorId || authorId.trim() === '') {
      throw new Error('Author ID is required');
    }
  }
}