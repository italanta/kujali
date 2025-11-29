export interface AddNoteToBudgetCommand
{
  orgId: string;
  budgetId: string;
  content: string;
  createdBy?: string;
  metadata?: {
    tags?: string[];
    priority?: 'low' | 'medium' | 'high';
    category?: string;
  };
}

