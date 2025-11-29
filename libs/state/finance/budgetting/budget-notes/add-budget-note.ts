// libs/state/finance/budgetting/budget-notes/add-budget-note.ts

export interface BudgetNote {
  budgetId: string;
  content: string;
  createdBy: string;
  createdAt: string;
}

/**
 * Adds a budget note to the state.
 * Stubbed implementation for Part 1.
 */
export async function addBudgetNote(note: BudgetNote): Promise<void> {
  // TODO: connect to Firestore or other persistence
  console.log('Budget note added:', note);
}
