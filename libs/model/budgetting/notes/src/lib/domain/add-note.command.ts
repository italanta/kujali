import { Notes } from '@app/model/finance/notes';

/**
 * Command to add a note to a budget.
 * 
 * This command encapsulates all the data needed to add a note to a specific budget.
 */
export interface AddNoteToBudgetCommand
{
  /** The organization ID that owns the budget */
  orgId: string;
  
  /** The budget ID to which the note will be added */
  budgetId: string;
  
  /** The note content to be added */
  note: Notes;
}

