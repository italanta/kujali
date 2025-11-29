import { IObject } from "@iote/bricks";

export interface BudgetNote extends IObject {
    content: string;
    createdBy?: string;
    createdAt: string;
}