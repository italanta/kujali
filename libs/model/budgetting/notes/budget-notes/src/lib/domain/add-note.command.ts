//this class encapsulates the logic for adding a note
export class AddNoteToBudgetCommand {
  constructor(
    public readonly budgetId: string,
    public readonly noteContent: string,
    public readonly authorId: string,
    public readonly timestamp?: Date
  ) {

    if (!budgetId || budgetId.trim() === '') {
        throw new Error('Budget ID is required');
    }
    if (!noteContent || noteContent.trim() === '') {
        throw new Error('Note content is required');
    }
    if (!authorId || authorId.trim() === '') {
        throw new Error('Author ID is required');
    }

    this.timestamp = timestamp || new Date();
  }
}
