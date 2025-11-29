import { HandlerTools } from '@iote/cqrs';
import { FunctionContext, FunctionHandler } from '@ngfi/functions';

import { AddNoteToBudgetCommand } from './add-note.command';

/**
 * Result returned after adding a note
 */
export interface AddNoteToBudgetResult {
  success: boolean;
  noteId?: string;
  message?: string;
}

/**
 * Generic command handler interface
 */
export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

/**
 * Handler for adding notes to budgets
 * Validates the command and persists the note using the repository
 */
export class AddNoteToBudgetHandler extends FunctionHandler<
  AddNoteToBudgetCommand,
  AddNoteToBudgetResult
> {
  public async execute(
    cmd: AddNoteToBudgetCommand,
    context: FunctionContext,
    tools: HandlerTools
  ): Promise<AddNoteToBudgetResult> {
    tools.Logger.log(
      () =>
        `[AddNoteToBudgetHandler].execute: Adding note to budget ${cmd.budgetId}`
    );

    // Validation: Check for empty content
    if (!cmd.content || cmd.content.trim() === '') {
      tools.Logger.error(
        () => `[AddNoteToBudgetHandler].execute: Note content cannot be empty`
      );
      return {
        success: false,
        message: 'Note content cannot be empty',
      };
    }

    // Validation: Check for valid budgetId
    if (!cmd.budgetId || cmd.budgetId.trim() === '') {
      tools.Logger.error(
        () => `[AddNoteToBudgetHandler].execute: Budget ID is required`
      );
      return {
        success: false,
        message: 'Budget ID is required',
      };
    }

    // Validation: Check for valid orgId
    if (!cmd.orgId || cmd.orgId.trim() === '') {
      tools.Logger.error(
        () => `[AddNoteToBudgetHandler].execute: Organization ID is required`
      );
      return {
        success: false,
        message: 'Organization ID is required',
      };
    }

    try {
      // Get repository for budget notes
      const notesRepo = tools.getRepository<any>(
        `orgs/${cmd.orgId}/budgets/${cmd.budgetId}/notes`
      );

      // Create note object
      const note = {
        content: cmd.content,
        authorId: cmd.authorId,
        budgetId: cmd.budgetId,
        orgId: cmd.orgId,
        createdAt: cmd.createdAt || new Date(),
        updatedAt: new Date(),
      };

      // Generate unique note ID
      const noteId = `note-${Date.now()}-${Math.random()
        .toString(36)
        .substr(2, 9)}`;

      // Write note to repository
      await notesRepo.write(note, noteId);

      tools.Logger.log(
        () =>
          `[AddNoteToBudgetHandler].execute: Successfully added note ${noteId} to budget ${cmd.budgetId}`
      );

      return {
        success: true,
        noteId: noteId,
        message: 'Note added successfully',
      };
    } catch (error) {
      tools.Logger.error(
        () => `[AddNoteToBudgetHandler].execute: Error adding note: ${error}`
      );
      return {
        success: false,
        message: `Failed to add note: ${error}`,
      };
    }
  }
}
