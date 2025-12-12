import { AddNoteToBudgetCommand } from './add-note.command';
import { AddNoteToBudgetResult } from './add-note.handler';
import { FunctionHandler } from '@ngfire/functions';

export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export class AddNoteToBudgetHandler extends FunctionHandler<
  AddNoteToBudgetCommand,
  AddNoteToBudgetResult
> {
  async execute(command: AddNoteToBudgetCommand): Promise<void> {
    // Basic validation
    if (!command.budgetId || !command.content) {
      throw new Error('Invalid command: budgetId and content are required.');
    }

    // Get repository
    const repository = this.getRepository();

    // Call repositor
    await repository.addNote({
      budgetId: command.budgetId,
      content: command.content,
      createdBy: command.createdBy,
    });
;
  }

  // Stub for getRepository
  private getRepository() {
    return {
      addNote: async (note: any) => {
        console.log('Adding note:', note);
      },    };
  }
}
export { AddNoteToBudgetResult };

