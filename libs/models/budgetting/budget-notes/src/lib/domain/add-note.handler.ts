import { FunctionHandler } from '@iote/cqrs';
import { AddNoteToBudgetCommand, AddNoteToBudgetResult } from './add-note.command';

/**
 * Generic command handler interface
 */
export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

/**
 * Handler for adding notes to budgets
 */
export class AddNoteToBudgetHandler 
  extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
{
  /**
   * Execute the add note command
   */
  async execute(command: AddNoteToBudgetCommand): Promise<AddNoteToBudgetResult> {
    try {
      // Validation
      if (!command.budgetId || command.budgetId.trim() === '') {
        return {
          success: false,
          message: 'Budget ID is required'
        };
      }

      if (!command.content || command.content.trim() === '') {
        return {
          success: false,
          message: 'Note content cannot be empty'
        };
      }

      if (!command.authorId || command.authorId.trim() === '') {
        return {
          success: false,
          message: 'Author ID is required'
        };
      }

      // Get repository from handler toolkit
      const repository = this.getRepository();
      
      // Add note to budget
      const noteId = await repository.addNote({
        budgetId: command.budgetId,
        content: command.content,
        authorId: command.authorId,
        timestamp: command.timestamp || new Date()
      });

      return {
        success: true,
        noteId,
        message: 'Note added successfully'
      };
      
    } catch (error) {
      return {
        success: false,
        message: `Failed to add note: ${error.message}`
      };
    }
  }
}
