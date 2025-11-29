// This command adds a note to a specific budget.
export class AddNoteToBudgetCommand {
  constructor(
    public readonly orgId: string,
    public readonly budgetId: string,
    public readonly content: string,
    public readonly createdBy: string
  ) {}
}
