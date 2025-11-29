import { AddNoteToBudgetCommand } from './add-note.command';
import { FunctionHandler } from '@ngfire/functions';

export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export class AddNoteToBudgetHandler implements FunctionHandler<AddNoteToBudgetCommand, void>, ICommandHandler<AddNoteToBudgetCommand> {
  async execute(command: AddNoteToBudgetCommand): Promise<void> {
    if (!command.content || !command.budgetId) {
      throw new Error('Budget ID and content are required');
    }

    const repo = this.getRepository();
    await repo.addNote(command.budgetId, command.content, command.createdBy);
  }

  private getRepository() {
    return {
      addNote: async (budgetId: string, content: string, createdBy: string) => {
        // logic to persist the note
      }
    };
  }
}
