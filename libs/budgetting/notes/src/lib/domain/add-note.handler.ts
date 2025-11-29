import { FunctionHandler, HandlerTools } from '@ngfire/functions';
import { AddNoteToBudgetCommand } from './add-note.command';

export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export class AddNoteToBudgetHandler
  extends FunctionHandler<AddNoteToBudgetCommand, void>
  implements ICommandHandler<AddNoteToBudgetCommand> {

  async execute(command: AddNoteToBudgetCommand, tools: HandlerTools): Promise<void> {
    // Basic validation
    if (!command.content || command.content.trim() === '') {
      throw new Error('Note content cannot be empty.');
    }

    if (!command.budgetId) {
      throw new Error('Budget ID is required.');
    }

    // Get repository (following CQRS pattern - check existing code for exact method name)
    const notesRepo = tools.getRepository('notes');

    // Create note object
    const newNote = {
      id: tools.generateId(), // or use a UUID library
      budgetId: command.budgetId,
      content: command.content.trim(),
      authorId: command.authorId,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    // Save to repository
    await notesRepo.create(newNote, newNote.id);

    tools.Logger.log(`Note added to budget ${command.budgetId}`);
  }
}
