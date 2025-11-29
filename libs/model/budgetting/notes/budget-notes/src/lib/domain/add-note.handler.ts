import { AddNoteToBudgetCommand } from './add-note.command';

export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

export class AddNoteToBudgetHandler implements ICommandHandler<AddNoteToBudgetCommand> {
  constructor(private repository: any) {} // use 'any' for now

  async execute(command: AddNoteToBudgetCommand): Promise<void> {
    if (!command.budgetId || !command.content) {
      throw new Error('Budget ID and content are required');
    }

    await this.repository.addNote(command.budgetId, {
      content: command.content,
      authorId: command.authorId,
      createdAt: new Date()
    });
  }
}
