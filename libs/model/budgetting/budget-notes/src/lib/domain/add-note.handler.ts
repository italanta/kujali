import { AddNoteToBudgetCommand } from './add-note.command';
import { AddNoteToBudgetResult } from './add-note-result';
import { FunctionHandler } from './function-handler';
import { BudgetRepository } from './budget.repository';

export interface HandlerToolkit {
  getRepository<T>(repositoryClass: new () => T): T;
}

export class AddNoteToBudgetHandler extends FunctionHandler<
  AddNoteToBudgetCommand,
  AddNoteToBudgetResult
> {
  private repository: BudgetRepository;

  constructor(toolkit: HandlerToolkit) {
    super();
    this.repository = toolkit.getRepository(BudgetRepository);
  }

  async execute(command: AddNoteToBudgetCommand): Promise<AddNoteToBudgetResult> {
    if (!command.noteText || command.noteText.trim() === '') {
      throw new Error('AddNoteToBudgetHandler: noteText cannot be empty');
    }

    const note = await this.repository.addNote({
      budgetId: command.budgetId,
      noteText: command.noteText,
      createdByUserId: command.createdByUserId,
      timestamp: command.timestamp,
    });

    return {
      noteId: note.id,
      budgetId: note.budgetId,
      noteText: note.noteText,
      createdByUserId: note.createdByUserId,
      timestamp: note.timestamp,
    };
  }
}
