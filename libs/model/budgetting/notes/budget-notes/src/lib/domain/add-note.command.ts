export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly content: string,
    public readonly authorId?: string,
    public readonly createdAt?: string
  ) { }
}

export type AddNoteToBudgetResult = {
  success: boolean;
  id?: string;
};
