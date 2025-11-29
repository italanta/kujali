import { FunctionHandler } from '@ngfire/functions';
import { ICommandHandler, getRepository } from '@iote/cqrs';
import { AddNoteToBudgetCommand } from './add-note.command';

export interface AddNoteToBudgetResult {
  noteId: string;
  success: boolean;
  message?: string;
}

export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
  implements ICommandHandler<AddNoteToBudgetCommand> {

  async execute(command: AddNoteToBudgetCommand): Promise<AddNoteToBudgetResult> {
    const { payload } = command;

    // Validation
    if (!payload.budgetId || !payload.content?.trim()) {
      throw new Error('Invalid: budgetId and non-empty content required.');
    }

    
    const repo = getRepository('BudgetNoteRepository');  
    const note = {
      ...payload,
      timestamp: payload.timestamp || new Date(),
      id: crypto.randomUUID()  
    };
    const result = await repo.addNote(note);

    return { noteId: result.id, success: true, message: 'Note added.' };
  }
}