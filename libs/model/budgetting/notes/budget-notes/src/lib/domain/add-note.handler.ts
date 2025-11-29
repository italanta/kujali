import { Injectable } from '@angular/core';
import { AddNoteToBudgetCommand } from './add-note.command';

export interface ICommandHandler<C, R> {
  execute(command: C): Promise<R>;
}

export type AddNoteToBudgetResult = {
  id: string;
  createdAt: string;
  // add other fields your handler returns
};

@Injectable()
export class AddNoteToBudgetHandler 
  implements ICommandHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> {
  
  async execute(command: AddNoteToBudgetCommand): Promise<AddNoteToBudgetResult> {
    const id = `note-${Date.now()}`;
    const createdAt = new Date().toISOString();

    // 1. Validate
    // 2. Create note
    // 3. Save to database
    // 4. Return result

return {
    id,
    createdAt,
    // example of returning some command data — remove or adapt as needed
    ...(command),
  }; 
 }
}