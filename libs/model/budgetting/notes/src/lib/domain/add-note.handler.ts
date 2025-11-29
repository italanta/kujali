import { HandlerTools } from '@iote/cqrs';
import { FunctionHandler, FunctionContext } from '@ngfi/functions';

import { Notes } from '@app/model/finance/notes';

import { AddNoteToBudgetCommand } from './add-note.command';

/**
 * Result type for the AddNoteToBudget command execution.
 */
export interface AddNoteToBudgetResult
{
  success: boolean;
  noteId?: string;
  message?: string;
}

/**
 * Repository path for budget notes.
 * Notes are stored as subcollection under each budget.
 */
const BUDGET_NOTES_REPO = (orgId: string, budgetId: string) => 
  `orgs/${orgId}/budgets/${budgetId}/notes`;

/**
 * Generic command handler interface.
 * 
 * @template TCommand - The command type
 */
export interface ICommandHandler<TCommand>
{
  /**
   * Executes the command.
   * 
   * @param command - The command to execute
   * @returns Promise that resolves when the command is executed
   */
  execute(command: TCommand): Promise<void>;
}

/**
 * Handler for adding a note to a budget.
 * 
 * This handler validates the command data and persists the note to Firestore.
 * It follows the CQRS pattern by separating command (write) operations from queries.
 */
export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
{
  /**
   * Executes the add note command.
   * 
   * @param command - The command containing budget and note data
   * @param context - The function execution context
   * @param tools - Handler tools providing access to repositories and logging
   * @returns Promise resolving to the result of the operation
   */
  public async execute(
    command: AddNoteToBudgetCommand, 
    context: FunctionContext, 
    tools: HandlerTools
  ): Promise<AddNoteToBudgetResult> 
  {
    tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Starting to add note to budget ${command.budgetId}`);

    // Step 1: Validate command data
    if (!command.orgId || !command.orgId.trim()) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler].execute: Invalid orgId provided`);
      return {
        success: false,
        message: 'Organization ID is required'
      };
    }

    if (!command.budgetId || !command.budgetId.trim()) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler].execute: Invalid budgetId provided`);
      return {
        success: false,
        message: 'Budget ID is required'
      };
    }

    if (!command.note) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler].execute: Note is required`);
      return {
        success: false,
        message: 'Note is required'
      };
    }

    // Step 2: Validate note content
    if (!command.note.note || !command.note.note.trim()) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler].execute: Note content cannot be empty`);
      return {
        success: false,
        message: 'Note content cannot be empty'
      };
    }

    try {
      // Step 3: Get repository for budget notes
      const notesRepo = tools.getRepository<Notes>(
        BUDGET_NOTES_REPO(command.orgId, command.budgetId)
      );

      tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Repository obtained for budget notes`);

      // Step 4: Prepare note with metadata
      const noteToAdd: Notes = {
        ...command.note,
        // Ensure the note has an ID if not provided
        id: command.note.id || `note_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
        // Timestamp can be added here if needed
      };

      // Step 5: Write note to repository
      await notesRepo.write(noteToAdd, noteToAdd.id!);

      tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Successfully added note ${noteToAdd.id} to budget ${command.budgetId}`);

      return {
        success: true,
        noteId: noteToAdd.id,
        message: 'Note added successfully'
      };
    } catch (error) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler].execute: Error adding note - ${error}`);
      
      return {
        success: false,
        message: `Failed to add note: ${error instanceof Error ? error.message : 'Unknown error'}`
      };
    }
  }
}

