import { ICommandHandler } from 'path-to-icommandhandler'; // Adjust import as per repo
import { AddNoteToBudgetCommand } from './add-note.command';

export class AddNoteToBudgetHandler implements ICommandHandler<AddNoteToBudgetCommand> {
  async execute(command: AddNoteToBudgetCommand): Promise<void> {
    if (!command.content || command.content.trim() === '') {
      throw new Error('Note content cannot be empty');
    }
    // Call your repository's addNote method here,
    // using injected services or helper methods.
  }
}
