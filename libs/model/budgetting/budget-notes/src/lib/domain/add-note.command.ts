export type NoteType = 'general' | 'reminder' | 'important'; 

export interface AddNoteToBudgetCommandPayload {
  budgetId: string;
  noteText: string;
  createdByUserId?: string;
  timestamp?: Date;
  noteType?: NoteType;
}

export class AddNoteToBudgetCommand {
  public readonly budgetId: string;
  public readonly noteText: string;
  public readonly createdByUserId?: string;
  public readonly timestamp: Date;
  public readonly noteType: NoteType;

  constructor(payload: AddNoteToBudgetCommandPayload) {
    const { budgetId, noteText, createdByUserId, timestamp, noteType } = payload;


    if (!budgetId || budgetId.trim().length === 0) {
      throw new Error('AddNoteToBudgetCommand: budgetId is required');
    }

    if (!noteText || noteText.trim().length === 0) {
      throw new Error('AddNoteToBudgetCommand: noteText cannot be empty');
    }

    if (noteText.length > 1000) {
      throw new Error('AddNoteToBudgetCommand: noteText cannot exceed 1000 characters');
    }

  
    this.budgetId = budgetId;
    this.noteText = noteText;
    this.createdByUserId = createdByUserId;
    this.timestamp = timestamp ?? new Date();
    this.noteType = noteType ?? 'general';
  }
}
