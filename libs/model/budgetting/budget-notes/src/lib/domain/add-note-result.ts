export interface AddNoteToBudgetResult {
  noteId: string;
  budgetId: string;
  noteText: string;
  createdByUserId?: string;
  timestamp: Date;
}
