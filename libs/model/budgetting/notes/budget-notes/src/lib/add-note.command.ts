class AddNoteToBudgetCommand {
  noteId: number;
  noteContent: string;
  budgetId: string;

  constructor(noteId: number, noteContent: string, budgetId: string) {
    this.noteId = noteId;
    this.noteContent = noteContent;
    this.budgetId = budgetId;
  }

  addNote(note) {
    this.noteContent = note;
  }
}
export { AddNoteToBudgetCommand };