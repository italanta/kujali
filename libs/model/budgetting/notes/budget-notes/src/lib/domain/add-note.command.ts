/**
 * Command to add a note to a budget
 */
export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly orgId: string,
    public readonly content: string,
    public readonly authorId: string,
    public readonly createdAt?: Date
  ) {}
}
