import { AddNoteToBudgetCommand } from './add-note.command';
import { FunctionHandler } from '@iote/cqrs/dist/function-handler'; // Assuming path

export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export class AddNoteToBudgetResult {
  constructor(public readonly success: boolean) { }
}

export class AddNoteToBudgetHandler
  extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
  implements ICommandHandler<AddNoteToBudgetCommand>
{
  async execute(command: AddNoteToBudgetCommand): Promise<void> {
    const { budgetId, note } = command;

    if (!note || note.trim().length === 0) {
      throw new Error('Note content cannot be empty.');
    }

    // Assuming getRepository is part of the toolkit in the payload
    // const budgetRepository = this.getRepository<BudgetRepository>('budgets');
    // await budgetRepository.addNote(budgetId, note);

    console.log(`Adding note to budget ${budgetId}: ${note}`);
    // Simulate a successful operation
    return Promise.resolve();
  }
}
