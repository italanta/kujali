import { IObject } from "@iote/bricks";
import { Timestamp } from "@firebase/firestore-types";

/**
 * Represents a note attached to a budget
 */
export interface BudgetNote extends IObject {
  /** The actual note content */
  content: string;

  /** ID of the budget this note is attached to */
  budgetId: string;

  /** ID of the user who created the note */
  createdBy: string;

  /** ID of the organization */
  orgId: string;

  /** Timestamp when the note was created */
  createdAt?: Timestamp | Date;

  /** Timestamp when the note was last updated */
  updatedAt?: Timestamp | Date;
}
