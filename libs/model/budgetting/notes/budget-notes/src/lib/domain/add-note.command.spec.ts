import { AddNoteToBudgetCommand } from './add-note.command';

describe('AddNoteToBudgetCommand', () => {
  describe('Constructor Validation', () => {
    it('should create a valid command with all required fields', () => {
      // Arrange
      const budgetId = 'budget-123';
      const noteContent = 'This is a test note';
      const authorId = 'user-456';
      const timestamp = new Date('2025-11-29T12:00:00Z');

      // Act
      const command = new AddNoteToBudgetCommand(
        budgetId,
        noteContent,
        authorId,
        timestamp
      );

      // Assert
      expect(command.budgetId).toBe(budgetId);
      expect(command.noteContent).toBe(noteContent);
      expect(command.authorId).toBe(authorId);
      expect(command.timestamp).toBe(timestamp);
    });

    it('should set default timestamp when not provided', () => {
      // Arrange
      const budgetId = 'budget-123';
      const noteContent = 'This is a test note';
      const authorId = 'user-456';
      const beforeCreation = new Date();

      // Act
      const command = new AddNoteToBudgetCommand(
        budgetId,
        noteContent,
        authorId
      );

      // Assert
      const afterCreation = new Date();
      expect(command.timestamp).toBeInstanceOf(Date);
      expect(command.timestamp!.getTime()).toBeGreaterThanOrEqual(
        beforeCreation.getTime()
      );
      expect(command.timestamp!.getTime()).toBeLessThanOrEqual(
        afterCreation.getTime()
      );
    });

    it('should throw error when budgetId is empty string', () => {
      // Arrange & Act & Assert
      expect(() => {
        new AddNoteToBudgetCommand('', 'Note content', 'user-123');
      }).toThrow('Budget ID is required');
    });

    it('should throw error when budgetId is only whitespace', () => {
      // Arrange & Act & Assert
      expect(() => {
        new AddNoteToBudgetCommand('   ', 'Note content', 'user-123');
      }).toThrow('Budget ID is required');
    });

    it('should throw error when noteContent is empty string', () => {
      // Arrange & Act & Assert
      expect(() => {
        new AddNoteToBudgetCommand('budget-123', '', 'user-123');
      }).toThrow('Note content is required');
    });

    it('should throw error when noteContent is only whitespace', () => {
      // Arrange & Act & Assert
      expect(() => {
        new AddNoteToBudgetCommand('budget-123', '   ', 'user-123');
      }).toThrow('Note content is required');
    });

    it('should throw error when authorId is empty string', () => {
      // Arrange & Act & Assert
      expect(() => {
        new AddNoteToBudgetCommand('budget-123', 'Note content', '');
      }).toThrow('Author ID is required');
    });

    it('should throw error when authorId is only whitespace', () => {
      // Arrange & Act & Assert
      expect(() => {
        new AddNoteToBudgetCommand('budget-123', 'Note content', '   ');
      }).toThrow('Author ID is required');
    });
  });

});
