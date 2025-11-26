import { AddNoteToBudgetCommand } from "./add-note.command";


export class AddNoteToBudgetHandler {
  async execute(command: AddNoteToBudgetCommand): Promise<void> {
    if (!command.noteContent?.trim()) {
      throw new Error('Note content cannot be empty');
    }

    // Placeholder for repository logic
    console.log(`Adding note ${command.noteId} to budget ${command.budgetId}`);
  }
}
