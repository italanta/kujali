export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly note: string,
  ) { }
}
