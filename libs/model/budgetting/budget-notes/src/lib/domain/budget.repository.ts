export interface BudgetNote {
  id: string;
  budgetId: string;
  noteText: string;
  createdByUserId?: string;
  timestamp: Date;
}

export class BudgetRepository {
  private notes: BudgetNote[] = [];

  async addNote(note: Omit<BudgetNote, 'id'>): Promise<BudgetNote> {
    const newNote: BudgetNote = { id: crypto.randomUUID(), ...note };
    this.notes.push(newNote);
    return newNote;
  }

  async getNotesByBudget(budgetId: string): Promise<BudgetNote[]> {
    return this.notes.filter((n) => n.budgetId === budgetId);
  }
}
