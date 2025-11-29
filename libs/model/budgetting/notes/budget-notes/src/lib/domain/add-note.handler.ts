import { AddNoteToBudgetCommand } from "./add-note.command";

// --- 1. Define the Generic Interface (as requested) ---
export interface ICommandHandler<TCommand> {
    /**
     * Executes the business logic associated with the command.
     * @param command The data transfer object defining the action.
     * @param toolkit A payload that provides access to shared resources like repositories.
     */
    execute(command: TCommand, toolkit: any): Promise<void>;
}

// --- 2. Define the Handler Class ---

// We assume FunctionHandler is the base class for serverless function handlers
export class AddNoteToBudgetHandler implements ICommandHandler<AddNoteToBudgetCommand> {

    // NOTE: If FunctionHandler provides the execute method signature, you would extend it:
    // export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand> { ...

    public async execute(command: AddNoteToBudgetCommand, toolkit: any): Promise<void> {

        // --- Basic Validation ---
        if (!command.budgetId || command.budgetId.trim() === '') {
            throw new Error('Command validation failed: A valid budgetId is required.');
        }

        if (!command.content || command.content.trim() === '') {
            throw new Error('Command validation failed: Note content cannot be empty.');
        }
        
        // --- Data Access and Persistence ---

        // 1. Access the repository using the provided toolkit payload
        // Assume getRepository returns an object with a method to save budget notes.
        const budgetNotesRepository = toolkit.getRepository('budget-notes'); 
        
        // 2. Perform the database operation
        const noteData = {
            budgetId: command.budgetId,
            content: command.content,
            userId: command.userId,
            // Add necessary metadata typically handled by the backend
            createdAt: new Date().toISOString()
        };

        // Call the repository method (e.g., using Firestore or Postgres adapter)
        await budgetNotesRepository.addNote(noteData);

        // No return value is needed for a Command (it just executes an action).
    }
}