import { Command } from '@iote/cqrs';

export interface AddNoteToBudgetCommandPayload {
  budgetId: string;
  content: string;
  authorId?: string;  
  timestamp?: Date;   
}

export class AddNoteToBudgetCommand extends Command<AddNoteToBudgetCommandPayload> {
  constructor(public readonly payload: AddNoteToBudgetCommandPayload) {
    super(payload);
  }
}