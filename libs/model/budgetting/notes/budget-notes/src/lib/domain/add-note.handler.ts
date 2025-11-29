import { AddNoteToBudgetCommand } from './add-note.command';
import { ICommandHandler } from './i-command-handler';

// Minimal result type
export type AddNoteToBudgetResult = { noteId: string };

export class AddNoteToBudgetHandler implements ICommandHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> {
  // If FunctionHandler exists in repo, extend it instead and adapt
  async execute(command: AddNoteToBudgetCommand, toolkit?: any): Promise<AddNoteToBudgetResult> {
    // basic validation
    if (!command.budgetId) throw new Error('budgetId is required');
    if (!command.authorId) throw new Error('authorId is required');
    if (!command.content || command.content.trim().length === 0) throw new Error('content is required');

    // obtain repository from toolkit - this matches the assignment description
    const repo = toolkit?.getRepository?.('budgetNotesRepository');
    if (!repo) {
      throw new Error('Repository "budgetNotesRepository" not available in handler toolkit');
    }

    // prepare note payload
    const now = command.createdAt ?? new Date().toISOString();
    const notePayload = {
      budgetId: command.budgetId,
      authorId: command.authorId,
      content: command.content,
      createdAt: now
    };

    // repository contract: addNote returns created id or object
    const created = await repo.addNote(notePayload);

    // return a minimal result
    return { noteId: created?.id ?? created?.noteId ?? '' };
  }
}