import {
  AddNoteToBudgetHandler,
  AddNoteToBudgetResult,
} from './add-note.handler';
import { AddNoteToBudgetCommand } from './add-note.command';

describe('AddNoteToBudgetHandler', () => {
  let handler: AddNoteToBudgetHandler;
  let mockRepository: any;
  let mockContext: any;

  beforeEach(() => {
    // Create a fresh handler instance for each test
    handler = new AddNoteToBudgetHandler();

    // Create mock repository
    mockRepository = {
      addNote: jest.fn(),
    };

    // Create mock context
    mockContext = {
      getRepository: jest.fn().mockReturnValue(mockRepository),
    };
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  describe('Successful Execution', () => {
    it('should successfully add a note and return success result', async () => {
      // Arrange
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        'This is a test note',
        'user-456'
      );
      const expectedNoteId = 'note-789';
      mockRepository.addNote.mockResolvedValue(expectedNoteId);

      // Act
      const result: AddNoteToBudgetResult = await handler.execute(
        command,
        mockContext
      );

      // Assert
      expect(result.success).toBe(true);
      expect(result.noteId).toBe(expectedNoteId);
      expect(result.error).toBeUndefined();
      expect(mockContext.getRepository).toHaveBeenCalledTimes(1);
      expect(mockRepository.addNote).toHaveBeenCalledTimes(1);
    });

    it('should call repository with correct note data', async () => {
      // Arrange
      const timestamp = new Date('2025-11-29T12:00:00Z');
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        'Test note content',
        'user-456',
        timestamp
      );
      mockRepository.addNote.mockResolvedValue('note-789');

      // Act
      await handler.execute(command, mockContext);

      // Assert
      expect(mockRepository.addNote).toHaveBeenCalledWith(
        expect.objectContaining({
          budgetId: 'budget-123',
          content: 'Test note content',
          authorId: 'user-456',
          timestamp: timestamp,
          createdAt: expect.any(Date),
        })
      );
    });

    it('should set createdAt timestamp when adding note', async () => {
      // Arrange
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        'Test note',
        'user-456'
      );
      mockRepository.addNote.mockResolvedValue('note-789');
      const beforeExecution = new Date();

      // Act
      await handler.execute(command, mockContext);

      // Assert
      const afterExecution = new Date();
      const callArgs = mockRepository.addNote.mock.calls[0][0];
      expect(callArgs.createdAt).toBeInstanceOf(Date);
      expect(callArgs.createdAt.getTime()).toBeGreaterThanOrEqual(
        beforeExecution.getTime()
      );
      expect(callArgs.createdAt.getTime()).toBeLessThanOrEqual(
        afterExecution.getTime()
      );
    });
  });

    describe('Validation Errors', () => {
    it('should return error when budgetId is empty', async () => {
      // Arrange
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        'Test note',
        'user-456'
      );
      // Manually override the budgetId to test validation
      (command as any).budgetId = '';

      // Act
      const result = await handler.execute(command, mockContext);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid budget ID');
      expect(result.noteId).toBeUndefined();
      expect(mockRepository.addNote).not.toHaveBeenCalled();
    });

    it('should return error when budgetId is only whitespace', async () => {
      // Arrange
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        'Test note',
        'user-456'
      );
      (command as any).budgetId = '   ';

      // Act
      const result = await handler.execute(command, mockContext);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid budget ID');
      expect(mockRepository.addNote).not.toHaveBeenCalled();
    });

    it('should return error when noteContent is empty', async () => {
      // Arrange
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        'Test note',
        'user-456'
      );
      (command as any).noteContent = '';

      // Act
      const result = await handler.execute(command, mockContext);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Note content cannot be empty');
      expect(mockRepository.addNote).not.toHaveBeenCalled();
    });

    it('should return error when noteContent exceeds maximum length', async () => {
      // Arrange
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        'Test note',
        'user-456'
      );
      (command as any).noteContent = 'A'.repeat(1001);

      // Act
      const result = await handler.execute(command, mockContext);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe(
        'Note content exceeds maximum length of 1000 characters'
      );
      expect(mockRepository.addNote).not.toHaveBeenCalled();
    });

    it('should return error when authorId is empty', async () => {
      // Arrange
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        'Test note',
        'user-456'
      );
      (command as any).authorId = '';

      // Act
      const result = await handler.execute(command, mockContext);

      // Assert
      expect(result.success).toBe(false);
      expect(result.error).toBe('Invalid author ID');
      expect(mockRepository.addNote).not.toHaveBeenCalled();
    });

    it('should accept note content at exactly 1000 characters', async () => {
      // Arrange
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        'A'.repeat(1000),
        'user-456'
      );
      mockRepository.addNote.mockResolvedValue('note-789');

      // Act
      const result = await handler.execute(command, mockContext);

      // Assert
      expect(result.success).toBe(true);
      expect(mockRepository.addNote).toHaveBeenCalled();
    });
  });

  describe('Edge Cases', () => {
    it('should handle special characters in note content', async () => {
      // Arrange
      const specialContent = '!@#$%^&*()_+-=[]{}|;:,.<>?/~`';
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        specialContent,
        'user-456'
      );
      mockRepository.addNote.mockResolvedValue('note-789');

      // Act
      const result = await handler.execute(command, mockContext);

      // Assert
      expect(result.success).toBe(true);
      expect(mockRepository.addNote).toHaveBeenCalledWith(
        expect.objectContaining({
          content: specialContent,
        })
      );
    });

    it('should handle unicode characters in note content', async () => {
      // Arrange
      const unicodeContent = '你好世界 🌍 مرحبا';
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        unicodeContent,
        'user-456'
      );
      mockRepository.addNote.mockResolvedValue('note-789');

      // Act
      const result = await handler.execute(command, mockContext);

      // Assert
      expect(result.success).toBe(true);
      expect(mockRepository.addNote).toHaveBeenCalledWith(
        expect.objectContaining({
          content: unicodeContent,
        })
      );
    });

    it('should handle multiline note content', async () => {
      // Arrange
      const multilineContent = 'Line 1\nLine 2\nLine 3';
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        multilineContent,
        'user-456'
      );
      mockRepository.addNote.mockResolvedValue('note-789');

      // Act
      const result = await handler.execute(command, mockContext);

      // Assert
      expect(result.success).toBe(true);
      expect(mockRepository.addNote).toHaveBeenCalledWith(
        expect.objectContaining({
          content: multilineContent,
        })
      );
    });
  });

  describe('Error Logging', () => {
    it('should log errors to console', async () => {
      // Arrange
      const command = new AddNoteToBudgetCommand(
        'budget-123',
        'Test note',
        'user-456'
      );
      const error = new Error('Test error');
      mockRepository.addNote.mockRejectedValue(error);
      const consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation();

      // Act
      await handler.execute(command, mockContext);

      // Assert
      expect(consoleErrorSpy).toHaveBeenCalledWith(
        'Error adding note to budget:',
        error
      );

      // Cleanup
      consoleErrorSpy.mockRestore();
    });
  });
});
