export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly noteContent: string,
    public readonly userId: string,
    public readonly timestamp: Date = new Date()
  ) {}
}