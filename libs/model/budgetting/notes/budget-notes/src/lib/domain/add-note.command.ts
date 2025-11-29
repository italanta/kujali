export class AddNoteToBudgetCommand {
  // The ID of the budget we are adding a note to
  public budgetId: string;

  // The actual text content of the note
  public content: string;

  // The ID of the user creating the note (good practice to include)
  public authorId: string;

  constructor(budgetId: string, content: string, authorId: string) {
    this.budgetId = budgetId;
    this.content = content;
    this.authorId = authorId;
  }
}