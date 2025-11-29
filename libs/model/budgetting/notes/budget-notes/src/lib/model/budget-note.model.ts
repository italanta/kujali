export interface BudgetNote {
  id: string;
  budgetId: string;
  content: string;
  userId: string;
  createdAt: Date;
  updatedAt: Date;
  isDeleted: boolean;
}