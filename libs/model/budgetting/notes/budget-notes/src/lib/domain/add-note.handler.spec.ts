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

});
