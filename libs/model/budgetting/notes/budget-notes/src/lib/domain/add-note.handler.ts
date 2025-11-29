import { HandlerTools } from "@iote/cqrs";
import { AddNoteToBudgetCommand } from "./add-note.command";    
import { FunctionHandler, FunctionContext } from '@ngfi/functions';
import { BudgetNote } from "./note.model";



export interface AddNoteToBudgetHResult {
    success: boolean;
    message: string;
}


export class   AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetHResult> {
    public async execute(command: AddNoteToBudgetCommand, context: FunctionContext, tools:HandlerTools ): Promise<AddNoteToBudgetHResult> {
        const {budgetId,content, createdBy} = command;
        if(!budgetId ){
            return {
                success: false,
                message: 'Budget ID is required',
            };
        }
        if(!content || content.trim() === '')  {
            return { success: false, message: 'Note content cannot be empty' };
        }
        const repository = tools.getRepository<BudgetNote>('budgets/${budgetId}/notes');
        await repository.create({
            createdBy,
            content,
            createdAt: new Date().toISOString(),
        });
        return {
            success: true,
            message: 'Note added successfully',
        };
    }
}