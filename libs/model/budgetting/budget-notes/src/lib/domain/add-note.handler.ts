import { AddNoteToBudgetResult } from './add-note-result';
import { AddNoteToBudgetCommand } from './add-note.command';
import { FunctionHandler } from './function-handler';

export class AddNoteToBudgetHandler extends FunctionHandler<
  AddNoteToBudgetCommand,
  AddNoteToBudgetResult
> {
  async execute(command: AddNoteToBudgetCommand, toolkit: any): Promise<void> {
    // Basic validation
    if (!command.content || command.content.trim() === '') {
      // return { success: false, message: 'Note content cannot be empty' };
    }

    if (!command.budgetId) {
      // return { success: false, message: 'Budget ID is required' };
    }

    // Access repository from toolkit
    const budgetRepository = toolkit?.getRepository?.('BudgetRepository');
    if (!budgetRepository) {
      // return { success: false, message: 'Repository not available in toolkit' };
    }

    try {
      // Call repository method
      const noteId = await budgetRepository.addNote(command.budgetId, {
        content: command.content,
        authorId: command.authorId,
        createdAt: command.createdAt,
      });

      // return { success: true, noteId };
    } catch (error: any) {
      // return { success: false, message: error.message || 'Failed to add note' };
    }
  }
}
