import { IObject } from '@iote/bricks';

/**
 * so here is the returnn object
 */
export interface AddNoteToBudgetResult extends IObject {
    noteId: string;
    budgetId: string;
    content: string;
    orgId: string;
    userId: string;
    createdAt: Date;
}
