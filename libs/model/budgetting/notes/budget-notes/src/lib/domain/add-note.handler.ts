import { AddNoteToBudgetCommand } from './add-note.command';

export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export interface AddNoteToBudgetResult {
  success: boolean;
  noteId?: string;
  message?: string;
}

export interface ExecuteContext {
  getRepository(): BudgetNotesRepository;
}

export interface BudgetNotesRepository {
  addNote(data: {
    budgetId: string;
    content: string;
    authorId: string;
    timestamp: Date;
  }): Promise<void>;
}

export class AddNoteToBudgetHandler {
  async execute(
    command: AddNoteToBudgetCommand,
    context: ExecuteContext
  ): Promise<AddNoteToBudgetResult> {
    try {
      this.validateCommand(command);

      const repository = context.getRepository();

      await repository.addNote({
        budgetId: command.budgetId,
        content: command.content,
        authorId: command.authorId,
        timestamp: command.timestamp,
      });

      return {
        success: true,
        message: 'Note added successfully to budget',
      };
    } catch (error) {
      return {
        success: false,
        message: error instanceof Error ? error.message : 'Unknown error occurred',
      };
    }
  }

  private validateCommand(command: AddNoteToBudgetCommand): void {
    if (!command.content || command.content.trim() === '') {
      throw new Error('Note content cannot be empty');
    }

    if (!command.budgetId || command.budgetId.trim() === '') {
      throw new Error('Budget ID is required');
    }

    if (!command.authorId || command.authorId.trim() === '') {
      throw new Error('Author ID is required');
    }
  }
}