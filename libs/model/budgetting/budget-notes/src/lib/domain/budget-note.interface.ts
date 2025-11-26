import { IObject } from "@iote/bricks";

export interface BudgetNote extends IObject {
  budgetId: string;
  orgId: string;
  content: string;
  authorId: string;
  timestamp: Date;
}