/**
 * Command data for adding a note to a budget
 */
export class AddNoteToBudgetCommand {
  /** The note content */
  content: string;

  /** ID of the budget to attach the note to */
  budgetId: string;

  /** ID of the user creating the note */
  createdBy: string;

  /** ID of the organization */
  orgId: string;

  constructor(data: {
    content: string;
    budgetId: string;
    createdBy: string;
    orgId: string;
  }) {
    this.content = data.content;
    this.budgetId = data.budgetId;
    this.createdBy = data.createdBy;
    this.orgId = data.orgId;
  }
}
