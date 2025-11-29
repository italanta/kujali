import { HandlerTools } from '@iote/cqrs';
import { FunctionContext, FunctionHandler } from '@ngfi/functions';

import { BudgetNote } from '../budget-note.interface';
import { AddNoteToBudgetCommand } from './add-note.command';
import { AddNoteToBudgetResult } from './add-note-result.interface';

/**
 * Repository path pattern for budget notes
 * Notes are stored under: orgs/{orgId}/budgets/{budgetId}/notes
 */
const BUDGET_NOTES_REPO_PATH = (orgId: string, budgetId: string): string => {
  return `orgs/${orgId}/budgets/${budgetId}/notes`;
};

/**
 * @class AddNoteToBudgetHandler
 *
 * Handler for the AddNoteToBudgetCommand.
 * Extends FunctionHandler to integrate with Firebase Cloud Functions.
 *
 * This handler is responsible for:
 * 1. Validating the command data
 * 2. Creating a BudgetNote entity
 * 3. Persisting the note to Firestore via the repository
 *
 * @extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
 */
export class AddNoteToBudgetHandler extends FunctionHandler<
  AddNoteToBudgetCommand,
  AddNoteToBudgetResult
> {
  /**
   * Executes the command to add a note to a budget
   *
   * @param command - The command containing note data
   * @param context - The function execution context (user, request info, etc.)
   * @param tools - Handler tools providing Logger and Repository access
   * @returns Promise resolving to the operation result
   */
  public async execute(
    command: AddNoteToBudgetCommand,
    context: FunctionContext,
    tools: HandlerTools
  ): Promise<AddNoteToBudgetResult> {
    tools.Logger.log(
      () =>
        `[AddNoteToBudgetHandler] Starting execution for budget: ${command.budgetId}`
    );

    try {
      // Step 1: Validate the command
      const validationErrors = command.validate();

      if (validationErrors.length > 0) {
        tools.Logger.log(
          () =>
            `[AddNoteToBudgetHandler] Validation failed: ${validationErrors.join(
              ', '
            )}`
        );

        return {
          success: false,
          error: 'Command validation failed',
          validationErrors,
        };
      }

      // Step 2: Get the repository for budget notes
      const notesRepo = tools.getRepository<BudgetNote>(
        BUDGET_NOTES_REPO_PATH(command.orgId, command.budgetId)
      );

      tools.Logger.log(
        () =>
          `[AddNoteToBudgetHandler] Repository acquired for path: orgs/${command.orgId}/budgets/${command.budgetId}/notes`
      );

      // Step 3: Create the BudgetNote entity
      const note: BudgetNote = {
        orgId: command.orgId,
        budgetId: command.budgetId,
        content: command.content.trim(),
        author: command.author.trim(),
        title: command.title?.trim(),
        isPinned: command.isPinned,
        createdOn: new Date(),
        updatedOn: new Date(),
        createdBy: context.auth?.uid || command.author,
      };

      tools.Logger.log(
        () =>
          `[AddNoteToBudgetHandler] Creating note with title: "${
            note.title || 'Untitled'
          }"`
      );

      // Step 4: Persist the note using the repository
      const savedNote = await notesRepo.create(note);

      tools.Logger.log(
        () =>
          `[AddNoteToBudgetHandler] Note created successfully with ID: ${savedNote.id}`
      );

      // Step 5: Return success result
      return {
        success: true,
        noteId: savedNote.id,
        createdAt: savedNote.createdOn,
      };
    } catch (error) {
      // Log and return error result
      const errorMessage =
        error instanceof Error ? error.message : 'Unknown error occurred';
      tools.Logger.log(() => `[AddNoteToBudgetHandler] Error: ${errorMessage}`);

      return {
        success: false,
        error: `Failed to create note: ${errorMessage}`,
      };
    }
  }

  /**
   * Optional: Rollback logic if the operation needs to be reverted
   * This could be called in a saga or transaction coordinator
   */
  private async rollback(
    noteId: string,
    command: AddNoteToBudgetCommand,
    tools: HandlerTools
  ): Promise<void> {
    tools.Logger.log(
      () => `[AddNoteToBudgetHandler] Rolling back note creation: ${noteId}`
    );

    const notesRepo = tools.getRepository<BudgetNote>(
      BUDGET_NOTES_REPO_PATH(command.orgId, command.budgetId)
    );

    await notesRepo.delete(noteId);
  }
}
