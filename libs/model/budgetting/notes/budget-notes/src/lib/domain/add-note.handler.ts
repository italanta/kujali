
import { AddNoteToBudgetCommand } from './add-note.command';

export interface IRepository {
  addNote(data: unknown): Promise<void>;
}

export interface IContext {
  getRepository(name: string): IRepository;
}

export interface ICommandHandler<TCommand, TResult = void> {
  execute(command: TCommand, context?: IContext): Promise<TResult>;
}

// result type
export interface AddNoteToBudgetResult {
  success: boolean;
}

// stub for base class
export class FunctionHandler<T, R> {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  execute(command: T, context: IContext): Promise<R> {
      throw new Error("Method not implemented.");
  }
}

// main handler class
export class AddNoteToBudgetHandler 
  extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> 
  implements ICommandHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> {
  
  async execute(command: AddNoteToBudgetCommand, context: IContext): Promise<AddNoteToBudgetResult> {
    if (!command.content || command.content.trim() === '') {
      throw new Error('Note content cannot be empty.');
    }
    if (!command.budgetId) {
      throw new Error('Budget ID is required.');
    }

    
    const repository = context.getRepository('budget-notes'); 
    
    await repository.addNote({
      budgetId: command.budgetId,
      content: command.content,
      authorId: command.authorId,
      createdAt: new Date()
    });

    return { success: true };
  }
}