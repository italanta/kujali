import { HandlerTools } from '@iote/cqrs';
import { FunctionHandler, FunctionContext } from '@ngfi/functions';

import { AddNoteToBudgetCommand } from './add-note.command';
import { Note } from './note.interface';

export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export class AddNoteToBudgetResult {
  constructor(public readonly success: boolean, public readonly noteId?: string) {}
}

const NOTES_REPO = (orgId: string, budgetId: string) => `orgs/${orgId}/budgets/${budgetId}/notes`;

export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> {
  public async execute(command: AddNoteToBudgetCommand, context: FunctionContext, tools: HandlerTools): Promise<AddNoteToBudgetResult> {
    // Basic validation
    if (!command.content || command.content.trim() === '') {
      throw new Error('Note content cannot be empty');
    }

    // Create note
    const note: Note = {
      id: '', // will be set by create
      content: command.content,
      createdAt: new Date(),
      createdBy: context.auth?.uid || 'unknown'
    };

    const notesRepo = tools.getRepository<Note>(NOTES_REPO(command.orgId, command.budgetId));
    const createdNote = await notesRepo.create(note);

    return new AddNoteToBudgetResult(true, createdNote.id);
  }
}