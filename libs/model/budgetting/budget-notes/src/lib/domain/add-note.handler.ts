import { HandlerTools } from '@iote/cqrs';
import { FunctionContext, FunctionHandler } from '@ngfi/functions';

import { AddNoteToBudgetCommand } from './add-note.command';
import { AddNoteToBudgetResult } from './add-note.result';

/**
 * so here it also extends the FunctionHandler which integrate with the existing function 
 */
export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> {


    public async execute(
        command: AddNoteToBudgetCommand,
        context: FunctionContext,
        tools: HandlerTools
    ): Promise<AddNoteToBudgetResult> {

        tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Adding note to budget ${command.budgetId}`);
        this.validateCommand(command, tools);

        //  the repository 
        const notesRepo = tools.getRepository<AddNoteToBudgetResult>(
            `orgs/${command.orgId}/budgets/${command.budgetId}/notes`
        );
        const note: AddNoteToBudgetResult = {
            noteId: '',
            budgetId: command.budgetId,
            content: command.content,
            orgId: command.orgId,
            userId: command.userId,
            createdAt: new Date(),
            id: ''
        };

        const savedNote = await notesRepo.create(note);
        tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Successfully added note ${savedNote.id}`);

        return {
            ...savedNote,
            noteId: savedNote.id!
        };
    }


    private validateCommand(command: AddNoteToBudgetCommand, tools: HandlerTools): void {
        tools.Logger.log(() => `[AddNoteToBudgetHandler].validateCommand: Validating command data`);

        if (!command.budgetId || command.budgetId.trim() === '') {
            throw new Error('hello the budget id is required');
        }

        if (!command.content || command.content.trim() === '') {
            throw new Error('the content cant be empty');
        }

        if (!command.orgId || command.orgId.trim() === '') {
            throw new Error('your organisation id is missing');
        }

        if (!command.userId || command.userId.trim() === '') {
            throw new Error('user id needed');
        }
        tools.Logger.log(() => `[AddNoteToBudgetHandler].validateCommand: Validation successful`);
    }
}
