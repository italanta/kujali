import { IObject } from '@iote/bricks';

/**
 * @interface BudgetNote
 *
 * Represents a note attached to a budget.
 * Notes allow users to document important information, decisions, or context
 * related to specific budgets.
 *
 * @extends IObject - Inherits id, createdOn, updatedOn, createdBy
 */
export interface BudgetNote extends IObject {
  /** Foreign key to the organization */
  orgId: string;

  /** Foreign key to the parent budget */
  budgetId: string;

  /** The content of the note */
  content: string;

  /** Display name or email of the user who created the note */
  author: string;

  /** Optional title for the note */
  title?: string;

  /** Whether this note is pinned (appears at top of list) */
  isPinned?: boolean;
}
