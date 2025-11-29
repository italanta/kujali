export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly noteContent: string,
    public readonly userId: string // It's good practice to know who is making the change
  ) {}
}