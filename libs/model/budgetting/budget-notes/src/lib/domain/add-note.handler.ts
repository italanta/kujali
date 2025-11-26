import { FunctionHandler } from '@ngfi/functions';
import { FunctionContext, HandlerTools } from '@iote/cqrs';

import { Budget } from '@app/model/finance/planning/budgets';
import { BudgetNote } from '../models/budget-note.interface';
import { BUDGET_NOTES_REPO } from '../models/budget-note.repo';
import { AddNoteToBudgetCommand } from './add-note.command';
import { AddNoteToBudgetResult } from './add-note-result.interface';

/**
 * Handler for adding notes to budgets
 * Validates the command and persists the note to Firestore
 */
export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
{
  /**
   * Execute the add note command
   * @param command - The command containing note data
   * @param context - Function execution context
   * @param tools - Handler tools including repository access and logging
   * @returns Result containing the created note ID and success status
   */
  public async execute(
    command: AddNoteToBudgetCommand,
    context: FunctionContext,
    tools: HandlerTools
  ): Promise<AddNoteToBudgetResult>
  {
    tools.Logger.log(() => `[AddNoteToBudgetHandler] Adding note to budget ${command.budgetId}`);

    try {
      // Step 1: Validate command data
      this._validateCommand(command, tools);

      // Step 2: Verify budget exists
      await this._verifyBudgetExists(command.budgetId, command.orgId, tools);

      // Step 3: Create the note object
      const note: BudgetNote = {
        content: command.content.trim(),
        budgetId: command.budgetId,
        createdBy: command.createdBy,
        orgId: command.orgId,
        createdAt: new Date()
      };

      // Step 4: Persist to repository
      const notesRepo = tools.getRepository<BudgetNote>(BUDGET_NOTES_REPO(command.orgId));
      const createdNote = await notesRepo.create(note);

      tools.Logger.log(() => `[AddNoteToBudgetHandler] Successfully created note ${createdNote.id}`);

      // Step 5: Return success result
      return {
        noteId: createdNote.id as string,
        success: true,
        message: 'Note successfully added to budget'
      };

    } catch (error) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler] Error: ${error}`);

      return {
        noteId: '',
        success: false,
        message: error instanceof Error ? error.message : 'Failed to add note to budget'
      };
    }
  }

  /**
   * Validate the command data
   * @private
   */
  private _validateCommand(command: AddNoteToBudgetCommand, tools: HandlerTools): void
  {
    const MAX_NOTE_LENGTH = 5000;

    // Validate content is not empty
    if (!command.content || command.content.trim().length === 0) {
      throw new Error('Note content cannot be empty');
    }

    // Validate content length
    if (command.content.length > MAX_NOTE_LENGTH) {
      throw new Error(`Note content exceeds maximum length of ${MAX_NOTE_LENGTH} characters`);
    }

    // Validate budgetId is provided
    if (!command.budgetId || command.budgetId.trim().length === 0) {
      throw new Error('Budget ID is required');
    }

    // Validate createdBy is provided
    if (!command.createdBy || command.createdBy.trim().length === 0) {
      throw new Error('Creator user ID is required');
    }

    // Validate orgId is provided
    if (!command.orgId || command.orgId.trim().length === 0) {
      throw new Error('Organization ID is required');
    }

    tools.Logger.log(() => '[AddNoteToBudgetHandler] Command validation passed');
  }

  /**
   * Verify that the budget exists before adding a note
   * @private
   */
  private async _verifyBudgetExists(
    budgetId: string,
    orgId: string,
    tools: HandlerTools
  ): Promise<void>
  {
    const BUDGETS_REPO_PATH = (orgId: string) => `orgs/${orgId}/budgets`;
    const budgetsRepo = tools.getRepository<Budget>(BUDGETS_REPO_PATH(orgId));

    try {
      const budget = await budgetsRepo.getDocumentById(budgetId);

      if (!budget) {
        throw new Error(`Budget with ID ${budgetId} not found`);
      }

      tools.Logger.log(() => `[AddNoteToBudgetHandler] Budget ${budgetId} exists - validation passed`);
    } catch (error) {
      throw new Error(`Budget validation failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
