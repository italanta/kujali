import { HandlerTools } from '@iote/cqrs';
import { FunctionContext, FunctionHandler } from '@ngfi/functions';

import { AddNoteToBudgetCommand, AddNoteToBudgetResult } from './add-note.command';

/**
 * Generic command handler interface following CQRS pattern
 */
export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

interface BudgetNote {
  id?: string;
  budgetId: string;
  content: string;
  authorId: string;
  timestamp: Date;
  createdAt: Date;
}

/**
 * Handler for AddNoteToBudgetCommand
 * 
 * Implements both the required ICommandHandler interface
 * and extends FunctionHandler for framework integration
 */
export class AddNoteToBudgetHandler 
  extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
{
  /**
   * Executes the AddNoteToBudget command
   * 
   * @param command - The command containing note data
   * @param context - Function execution context
   * @param tools - Handler tools including repository access
   * @returns Promise resolving to operation result
   */
  public async execute(
    command: AddNoteToBudgetCommand,
    context: FunctionContext,
    tools: HandlerTools
  ): Promise<AddNoteToBudgetResult> {
    
    tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Starting for budget: ${command.budgetId}`);

    try {
      // Basic validation as required
      if (!command.orgId || command.orgId.trim().length === 0) {
        throw new Error('Organization ID is required');
      }

      if (!command.budgetId || command.budgetId.trim().length === 0) {
        throw new Error('Budget ID is required');
      }

      if (!command.content || command.content.trim().length === 0) {
        throw new Error('Note content cannot be empty');
      }

      if (!command.authorId || command.authorId.trim().length === 0) {
        throw new Error('Author ID is required');
      }

      // Get repository using handler toolkit as required
      const notesRepo = tools.getRepository<BudgetNote>(
        `orgs/${command.orgId}/budgets/${command.budgetId}/notes`
      );

      // Prepare note data
      const noteData = {
        budgetId: command.budgetId,
        content: command.content.trim(),
        authorId: command.authorId,
        timestamp: command.timestamp || new Date(),
        createdAt: new Date()
      };

      // Call repository's create method (equivalent to addNote)
      const createdNote = await notesRepo.create(noteData);

      tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Note created with ID: ${createdNote.id}`);

      // Return success result
      return {
        success: true,
        noteId: createdNote.id,
        message: 'Note added successfully to budget'
      };

    } catch (error) {
      // Handle errors
      const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
      
      tools.Logger.error(() => `[AddNoteToBudgetHandler].execute: Error: ${errorMessage}`);

      return {
        success: false,
        error: errorMessage
      };
    }
  }
}