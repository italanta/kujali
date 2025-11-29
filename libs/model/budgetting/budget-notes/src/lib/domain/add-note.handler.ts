// add-note-to-budget.handler.ts
import { Injectable } from '@nestjs/common';
import { AddNoteToBudgetCommand } from './add-note.command';
import { BudgetNotesService } from '../services/budget-notes.service';

@Injectable()
export class AddNoteToBudgetHandler {
    constructor(private readonly service: BudgetNotesService) { }

    // Method to handle adding a note
    async execute(command: AddNoteToBudgetCommand): Promise<void> {
        try {
            // Call the service to add the note
            await this.service.addNoteToBudget(command.budgetId, command.note);
            console.log('Note added successfully');
        } catch (error) {
            console.error('Error adding note:', error);
            throw error;
        }
    }
}
