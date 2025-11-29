import { AddNoteToBudgetCommand } from './add-note.command';

export interface ICommandHandler<T> {
  execute(command: T): Promise<any>;
}

export class AddNoteToBudgetHandler
  implements ICommandHandler<AddNoteToBudgetCommand>
{
  constructor(private readonly repository: any) {}

  async execute(command: AddNoteToBudgetCommand): Promise<any> {
    if (!command.content || command.content.trim().length === 0) {
      throw new Error('Note content cannot be empty');
    }

    const note = {
      budgetId: command.budgetId,
      authorId: command.authorId,
      content: command.content,
      createdAt: command.createdAt,
    };

    return this.repository.addNote(note);
  }
}
