import { Command } from '@iote/cqrs';

export interface AddNoteToBudgetCommandPayload {
  budgetId: string;
  content: string;
  authorId?: string;  // Optional for user tracking
  timestamp?: Date;   // Optional, defaults to current
}

export class AddNoteToBudgetCommand extends Command<AddNoteToBudgetCommandPayload> {
  constructor(public readonly payload: AddNoteToBudgetCommandPayload) {
    super(payload);
  }
}