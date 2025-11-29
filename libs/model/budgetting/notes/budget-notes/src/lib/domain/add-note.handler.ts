import { AddNoteToBudgetCommand, AddNoteToBudgetResult } from './add-note.command';
import { FunctionHandler, FunctionContext } from '@ngfi/functions';
import { HandlerTools } from '@iote/cqrs';

export interface ICommandHandler<TCommand> {
    execute(command: TCommand): Promise<void>;
}

export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> {
    public async execute(
        command: AddNoteToBudgetCommand,
        _context: FunctionContext,
        tools: HandlerTools
    ): Promise<AddNoteToBudgetResult> {
        if (!command) {
            throw new Error('Command payload is required');
        }

        if (!command.content || command.content.trim().length === 0) {
            throw new Error('Note content cannot be empty');
        }

        if (!command.budgetId || command.budgetId.trim().length === 0) {
            throw new Error('Budget id is required');
        }

        const repo = tools?.getRepository?.('budget-notes') as any;

        if (!repo || typeof repo.addNote !== 'function') {
            throw new Error('Repository "budget-notes" not available or missing addNote method');
        }

        const note = {
            budgetId: command.budgetId,
            content: command.content,
            authorId: command.authorId ?? null,
            createdAt: command.createdAt ?? new Date().toISOString(),
        };

        const result = await repo.addNote(note);

        const id = result && (result.id || result);

        return { success: true, id } as AddNoteToBudgetResult;
    }
}

export default AddNoteToBudgetHandler;

