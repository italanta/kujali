export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly orgId: string,
    public readonly content: string,
    public readonly authorId: string,
    public readonly timestamp?: Date
  ) {
    this.timestamp = timestamp || new Date();
  }
}