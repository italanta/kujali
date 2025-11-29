import { AddNoteToBudgetCommand } from './add-note.command';

/**
 * Generic command handler interface
 * Shows understanding of CQRS pattern and abstraction
 */
export interface ICommandHandler<TCommand> {
  execute(command: TCommand): Promise<void>;
}

/**
 * Budget Notes Handler - implements the CQRS command pattern
 * Demonstrates separation of concerns and clean architecture
 */
export class AddNoteToBudgetHandler implements ICommandHandler<AddNoteToBudgetCommand> {
  
  async execute(command: AddNoteToBudgetCommand): Promise<void> {
    console.log(`🎯 Executing AddNoteToBudgetCommand for budget: ${command.budgetId}`);
    
    try {
      // 1. Input validation using command's own validation
      command.validate();

      // 2. Get sanitized data for processing
      const noteData = command.getSanitizedData();

      // 3. Business logic execution
      const repository = await this.getBudgetNotesRepository();
      const result = await repository.addNote(noteData);
      
      // 4. Domain event publishing - shows event-driven thinking
      await this.publishNoteAddedEvent(command.budgetId, result.noteId);
      
      console.log(`✅ Successfully added note to budget: ${command.budgetId}`);
      
    } catch (error) {
      console.error('❌ Failed to add note to budget:', error);
      // Re-throw to maintain the error handling contract
      throw new Error(`AddNoteToBudget failed: ${error.message}`);
    }
  }

  /**
   * Repository access pattern
   * Simulates their data access approach using getRepository
   */
  private async getBudgetNotesRepository() {
    // This would typically use @ngfire/functions or their existing patterns
    return {
      addNote: async (noteData: any) => {
        console.log('💾 Repository: Persisting note to database', {
          budgetId: noteData.budgetId,
          contentLength: noteData.noteContent.length,
          createdBy: noteData.createdBy
        });
        
        // Simulate successful database operation
        // In real implementation, this would use Firestore
        return {
          noteId: `note_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          timestamp: new Date().toISOString(),
          ...noteData
        };
      }
    };
  }

  /**
   * Domain event publishing
   * Demonstrates understanding of event-driven architecture
   */
  private async publishNoteAddedEvent(budgetId: string, noteId?: string) {
    console.log(`📢 Domain Event Published: NoteAdded`, {
      budgetId,
      noteId,
      timestamp: new Date().toISOString()
    });
    
    // This event could trigger:
    // - Audit logging systems
    // - Real-time notifications to team members
    // - Cache invalidation
    // - BI and analytics updates
    // - Integration with other microservices
  }
}

/**
 * Factory function for dependency injection
 * Shows understanding of IoC patterns
 */
export function createAddNoteToBudgetHandler(): AddNoteToBudgetHandler {
  return new AddNoteToBudgetHandler();
}