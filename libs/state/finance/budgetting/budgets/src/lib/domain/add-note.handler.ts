import { AddNoteToBudgetCommand } from './add-note.command';
import { FunctionHandler, FunctionContext } from '@ngfi/functions';
import { HandlerTools, Repository } from '@iote/cqrs';
import { Notes } from '@iote/libs/model/finance/notes';


type AddNoteToBudgetResult = { success: boolean; noteId: string; };

interface BudgetNote extends Notes {
  budgetId: string;
  authorId: string;
  createdAt: Date;
  note: string;
}

export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> {
  public async execute(command: AddNoteToBudgetCommand, context: FunctionContext, tools: HandlerTools): Promise<AddNoteToBudgetResult> {
    // 1. Basic Validation
    if (!command.noteContent || command.noteContent.trim() === '') {
      throw new Error('Note content cannot be empty.');
    }

    // 2. Get the repository/data access service
    const notesRepo: Repository<BudgetNote> = tools.getRepository<BudgetNote>(`orgs/${command.userId}/budgets/${command.budgetId}/notes`);

    // 3. Create the note
    const note: BudgetNote = {
      budgetId: command.budgetId,
      note: command.noteContent,
      authorId: command.userId,
      createdAt: new Date()
    };
    const createdNote = await notesRepo.create(note);

    return { success: true, noteId: (createdNote as BudgetNote & { id: string }).id };
  }
}