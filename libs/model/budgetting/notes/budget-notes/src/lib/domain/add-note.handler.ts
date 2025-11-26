import { FunctionHandler } from '@iote/cqrs';
import { AddNoteToBudgetCommand } from './add-note.command';

export interface AddNoteToBudgetResult {
  success: boolean;
  error?: string;
}

export class AddNoteToBudgetHandler
  extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
{
  public async execute(
    command: AddNoteToBudgetCommand,
    payload?: any
  ): Promise<AddNoteToBudgetResult> 
  {
    if (!command.content || command.content.trim() === '') {
      return { success: false, error: 'Note content cannot be empty.' };
    }
    if (!command.budgetId) {
      return { success: false, error: 'Budget ID is required.' };
    }

    const repo = payload?.getRepository
      ? payload.getRepository('budget-notes')
      : null;

    if (!repo) {
      return { success: false, error: 'Repository unavailable.' };
    }

    await repo.addNote({
      budgetId: command.budgetId,
      content: command.content,
      authorId: command.authorId,
      createdAt: command.createdAt,
    });

    return { success: true };
  }
}
