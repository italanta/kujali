export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly authorId: string,
    public readonly content: string,
    public readonly createdAt?: string // ISO timestamp optional
  ) {}
}