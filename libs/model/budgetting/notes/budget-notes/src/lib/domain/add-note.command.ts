export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly note: string,
    public readonly authorId: string,
    public readonly createdAt: Date
  ) {}
}