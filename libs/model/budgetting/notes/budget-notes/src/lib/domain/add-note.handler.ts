import { AddNoteToBudgetCommand } from './add-note.command';
import { ICommandHandler } from './command-handler.interface';

export class AddNoteToBudgetHandler implements ICommandHandler<AddNoteToBudgetCommand> {
  async execute(command: AddNoteToBudgetCommand, toolkit?: any): Promise<void> {
    if (!command.note || command.note.trim() === '') {
      // throw an error or handle invalid input as needed
      throw new Error('Note content cannot be empty.');
    }
    const repository = toolkit?.getRepository?.('BudgetNoteRepository');
    if (!repository) {
      throw new Error('Repository not found.');
    }

    await repository.addNote({
      budgetId: command.budgetId,
      note: command.note,
      authorId: command.authorId,
      createdAt: command.createdAt,
    });
  }
}