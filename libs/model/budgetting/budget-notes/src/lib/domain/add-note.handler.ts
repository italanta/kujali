import { HandlerTools } from '@iote/cqrs';
import { FunctionHandler, FunctionContext } from '@ngfi/functions';

import { AddNoteToBudgetCommand } from './add-note.command';
import { AddNoteToBudgetResult } from './add-note-result.interface';
import { BudgetNote } from './budget-note.interface';

export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
{
  public async execute(command: AddNoteToBudgetCommand, context: FunctionContext, tools: HandlerTools): Promise<AddNoteToBudgetResult> {
    tools.Logger.log(() => `Adding note to budget ${command.budgetId}`);

    if (!command.content || command.content.trim().length === 0) {
      return {
        success: false,
        message: 'Note content cannot be empty'
      };
    }

    if (!command.budgetId || !command.orgId || !command.authorId) {
      return {
        success: false,
        message: 'Missing required fields: budgetId, orgId, or authorId'
      };
    }

    try {
      const notesRepo = tools.getRepository<BudgetNote>(`orgs/${command.orgId}/budgets/${command.budgetId}/notes`);

      const note: BudgetNote = {
        id: tools.generateId(),
        budgetId: command.budgetId,
        orgId: command.orgId,
        content: command.content,
        authorId: command.authorId,
        timestamp: command.timestamp || new Date()
      };

      await notesRepo.addNote(note);

      return {
        success: true,
        noteId: note.id,
        message: 'Note added successfully'
      };
    } catch (error) {
      tools.Logger.error(() => `Error adding note to budget: ${error}`);
      return {
        success: false,
        message: 'Failed to add note to budget'
      };
    }
  }
}