import { HandlerTools } from '@iote/cqrs';
import { FunctionHandler, FunctionContext } from '@ngfi/functions';
import { Notes } from '@app/model/finance/notes';
import { AddNoteToBudgetCommand } from './add-note.command';

export interface AddNoteToBudgetResult
{
  success: boolean;
  noteId?: string;
  message?: string;
  errorCode?: 'VALIDATION_ERROR' | 'REPOSITORY_ERROR' | 'PERMISSION_ERROR' | 'UNKNOWN_ERROR';
  createdAt?: Date;
}

const BUDGET_NOTES_REPO = (orgId: string, budgetId: string) => 
  `orgs/${orgId}/budgets/${budgetId}/notes`;

const MAX_CONTENT_LENGTH = 10000;
const MIN_CONTENT_LENGTH = 1;

export class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult>
{
  public async execute(
    data: AddNoteToBudgetCommand, 
    context: FunctionContext, 
    tools: HandlerTools
  ): Promise<AddNoteToBudgetResult> 
  {
    const startTime = Date.now();
    tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Starting - budgetId: ${data.budgetId}, orgId: ${data.orgId}`);
    
    const validationResult = this.validateCommand(data);
    if (!validationResult.isValid) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler].execute: Validation failed - ${validationResult.error}`);
      return {
        success: false,
        message: validationResult.error,
        errorCode: 'VALIDATION_ERROR'
      };
    }

    const sanitizedContent = data.content.trim();
    if (sanitizedContent.length < MIN_CONTENT_LENGTH) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler].execute: Content too short (${sanitizedContent.length} chars)`);
      return {
        success: false,
        message: `Note content must be at least ${MIN_CONTENT_LENGTH} character(s)`,
        errorCode: 'VALIDATION_ERROR'
      };
    }

    if (sanitizedContent.length > MAX_CONTENT_LENGTH) {
      tools.Logger.error(() => `[AddNoteToBudgetHandler].execute: Content too long (${sanitizedContent.length} chars)`);
      return {
        success: false,
        message: `Note content cannot exceed ${MAX_CONTENT_LENGTH} characters`,
        errorCode: 'VALIDATION_ERROR'
      };
    }

    try 
    {
      const notesRepo = tools.getRepository<Notes>(BUDGET_NOTES_REPO(data.orgId, data.budgetId));
      
      const note: Notes = {
        note: sanitizedContent,
        createdBy: data.createdBy || context.userId || 'system',
        createdOn: new Date() as any,
        ...(data.metadata && { metadata: data.metadata })
      };

      const createdNote = await notesRepo.create(note);
      
      const duration = Date.now() - startTime;
      tools.Logger.log(() => `[AddNoteToBudgetHandler].execute: Successfully added note with id ${createdNote.id} in ${duration}ms`);
      
      return {
        success: true,
        noteId: createdNote.id,
        message: 'Note added successfully',
        createdAt: new Date()
      };
    } 
    catch (error) 
    {
      const duration = Date.now() - startTime;
      const errorMessage = error instanceof Error ? error.message : 'Unknown error';
      const errorStack = error instanceof Error ? error.stack : undefined;
      
      tools.Logger.error(() => `[AddNoteToBudgetHandler].execute: Error after ${duration}ms - ${errorMessage}`);
      if (errorStack) {
        tools.Logger.error(() => `[AddNoteToBudgetHandler].execute: Stack trace - ${errorStack}`);
      }
      
      let errorCode: AddNoteToBudgetResult['errorCode'] = 'UNKNOWN_ERROR';
      if (errorMessage.includes('permission') || errorMessage.includes('access')) {
        errorCode = 'PERMISSION_ERROR';
      } else if (errorMessage.includes('repository') || errorMessage.includes('firestore')) {
        errorCode = 'REPOSITORY_ERROR';
      }
      
      return {
        success: false,
        message: `Failed to add note: ${errorMessage}`,
        errorCode
      };
    }
  }

  private validateCommand(data: AddNoteToBudgetCommand): { isValid: boolean; error?: string } {
    if (!data.orgId || typeof data.orgId !== 'string' || data.orgId.trim().length === 0) {
      return { isValid: false, error: 'Organisation ID is required and must be a non-empty string' };
    }

    if (!data.budgetId || typeof data.budgetId !== 'string' || data.budgetId.trim().length === 0) {
      return { isValid: false, error: 'Budget ID is required and must be a non-empty string' };
    }

    if (!data.content || typeof data.content !== 'string') {
      return { isValid: false, error: 'Note content is required and must be a string' };
    }

    return { isValid: true };
  }
}

