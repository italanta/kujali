import { FunctionHandler, FunctionContext } from '@ngfi/functions';
import { HandlerTools } from '@iote/cqrs';
import { Notes } from '@app/model/finance/notes';
import { AddNoteToBudgetCommand } from './add-note.command';

// Command handler interface contract
export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

// Response DTO with note details and metadata
export interface AddNoteToBudgetResult {
  id: string;
  budgetId: string;
  content: string;
  createdBy: string;
  createdOn: Date;
}

// Repository path builder for Firestore organization-budget-notes structure
const NOTES_REPO_PATH = (orgId: string, budgetId: string) => 
  `orgs/${orgId}/budgets/${budgetId}/notes`;

export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> {

  public async execute(
    command: AddNoteToBudgetCommand,
    context: FunctionContext,
    tools: HandlerTools
  ): Promise<AddNoteToBudgetResult> {
    // Validate command data before processing
    this.validate(command, tools);

    // Get repository instance scoped to org-budget pair
    const notesRepository = tools.getRepository<Notes>(
      NOTES_REPO_PATH(command.orgId, command.budgetId)
    );
    
    // Map command to Note entity with trimmed content
    const note: Notes = {
      note: command.content.trim(),
      createdBy: command.createdBy
    };
    
    // Persist note and get the created instance with generated metadata
    const createdNote = await notesRepository.create(note);

    // Validate auto-generated fields
    if (!createdNote.id) {
      throw new Error('Failed to create note: ID was not generated');
    }

    if (!createdNote.createdOn) {
      throw new Error('Failed to create note: createdOn timestamp was not set');
    }

    tools.Logger.log(() => 
      `Note added to budget ${command.budgetId} in org ${command.orgId}`
    );

    // Map persisted note back to response DTO
    return {
      id: createdNote.id,
      budgetId: command.budgetId,
      content: createdNote.note,
      createdBy: createdNote.createdBy || command.createdBy,
      createdOn: createdNote.createdOn
    };
  }

  // Validate command prerequisites to fail fast
  private validate(command: AddNoteToBudgetCommand, tools: HandlerTools): void {
    if (!command.orgId) {
      throw new Error('Organization ID is required');
    }
    
    if (!command.budgetId) {
      throw new Error('Budget ID is required');
    }
    
    if (!command.content || command.content.trim() === '') {
      throw new Error('Note content cannot be empty');
    }
    
    if (!command.createdBy) {
      throw new Error('Creator is required');
    }

    tools.Logger.log(() => 
      `Validation passed for budget ${command.budgetId}`
    );
  }
}