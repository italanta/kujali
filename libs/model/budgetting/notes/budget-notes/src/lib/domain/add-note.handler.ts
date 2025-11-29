// libs/model/budgetting/notes/budget-notes/src/lib/add-note.handler.ts

import { FunctionHandler } from '@ngfi/functions';
import { AddNoteToBudgetCommand } from './add-note.command';
import { addBudgetNote, BudgetNote } from '../../../../../../../state/finance/budgetting/budget-notes/add-budget-note';

/**
 * Handler responsible for processing the AddNoteToBudgetCommand.
 * Validates command data and delegates the creation of the note
 * to the state helper function.
 */
export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, void> {

  /**
   * Executes the command to add a note to a budget.
   * @param command - The AddNoteToBudgetCommand instance containing note data.
   */
  async execute(command: AddNoteToBudgetCommand): Promise<void> {
    const { budgetId, content, createdBy, createdAt } = command;

    // --- Validate input ---
    if (!budgetId?.trim()) throw new Error('budgetId is required');
    if (!content?.trim()) throw new Error('Note content cannot be empty');
    if (!createdBy?.trim()) throw new Error('createdBy is required');

    // --- Prepare note object ---
    const note: BudgetNote = {
      budgetId,
      content,
      createdBy,
      createdAt,
    };

    // --- Call the state helper ---
    await addBudgetNote(note);
  }
}
