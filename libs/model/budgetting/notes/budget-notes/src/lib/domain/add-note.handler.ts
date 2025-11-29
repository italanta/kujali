import { FunctionHandler } from '@ngfi/functions';
import { AddNoteToBudgetCommand } from './add-note.command';

export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export interface AddNoteToBudgetResult {
  success: boolean;
  noteId?: string;
  error?: string;
}

//ICommandHandler is a conceptual interface, not the base type used by CQRS
export class AddNoteToBudgetHandler extends FunctionHandler<
  AddNoteToBudgetCommand,
  AddNoteToBudgetResult
> {
  //implements ICommandHandler<AddNoteToBudgetCommand>
  public async execute(
    command: AddNoteToBudgetCommand,
    context?: any
  ): Promise<AddNoteToBudgetResult> {
    try {
      // Validate command
      this.validateCommand(command);

      // Get repository from context (provided by FunctionHandler)
      const repository = context?.getRepository();

      if (!repository) {
        throw new Error('Repository not available in execution context');
      }

      // Prepare note data
      const noteData = {
        budgetId: command.budgetId,
        content: command.noteContent,
        authorId: command.authorId,
        timestamp: command.timestamp,
        createdAt: new Date(),
      };

      // Call repository method to persist the note
      const noteId = await repository.addNote(noteData);

      return {
        success: true,
        noteId: noteId,
      };
    } catch (error) {
      console.error('Error adding note to budget:', error);
      return {
        success: false,
        error:
          error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  private validateCommand(command: AddNoteToBudgetCommand): void {
    if (!command.budgetId || command.budgetId.trim() === '') {
      throw new Error('Invalid budget ID');
    }

    if (!command.noteContent || command.noteContent.trim() === '') {
      throw new Error('Note content cannot be empty');
    }

    if (command.noteContent.length > 1000) {
      throw new Error('Note content exceeds maximum length of 1000 characters');
    }

    if (!command.authorId || command.authorId.trim() === '') {
      throw new Error('Invalid author ID');
    }
  }
}
