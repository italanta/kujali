
export default class AddNoteToBudgetCommand {
  public readonly budgetId: string;
  public readonly note: string;

  constructor(budgetId: string, note: string) {
    if (!budgetId) throw new Error("budgetId is required");
    if (!note) throw new Error("note is required");

    this.budgetId = budgetId;
    this.note = note;
  }
}
