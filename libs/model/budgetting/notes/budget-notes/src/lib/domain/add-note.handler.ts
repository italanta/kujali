import { FunctionHandler } from '@ngfi/functions';
import {AddNoteToBudgetCommand, AddNoteToBudgetResult } from './add-note.command'

export interface IcommandHandler<TCommand> {
    execute(command: TCommand): Promise<AddNoteToBudgetResult>;
}

interface HandlerToolKit {
    getRepository<TRepo>(token: string): TRepo;
}

export interface BudgetNoteRepository {
    addNote(input: {
        budgetID: string;
        content: string;
        authorID: string;
        createdAt: Date;
    }): Promise<string> //returns noteID
}

export class AddNoteToBudgetHandler extends FunctionHandler<
    AddNoteToBudgetCommand,
    AddNoteToBudgetResult > {
        async execute(
            command: AddNoteToBudgetCommand,
            toolkit: HandlerToolKit
        ): Promise<AddNoteToBudgetResult> {
            if (!command.budgetID) {
                throw new Error('Budget Id is required to add note')
            }

            if (!command.authorID) {
                throw new Error('Author Id is required')
            }

            const trimmedContent = command.content?.trim();
            if (!trimmedContent) {
                throw new Error('Note cannot be empty.')
            }


        // get data access abstraction from the handler toolkit 
        const repo = toolkit.getRepository<BudgetNoteRepository>('BudgetNoteRepository');
        
        const noteId = await repo.addNote({
            budgetID: command.budgetID,
            content: trimmedContent,
            authorID: command.authorID,
            createdAt: command.createdAt ?? new Date(),
        });
    
        return { noteId}
        }
    }