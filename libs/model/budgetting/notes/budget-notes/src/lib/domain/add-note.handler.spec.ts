import { HandlerTools, Repository } from '@iote/cqrs';
import { FunctionContext } from '@ngfi/functions';

import { BudgetNote } from '../budget-note.interface';
import { AddNoteToBudgetCommand } from './add-note.command';
import { AddNoteToBudgetHandler } from './add-note.handler';
import { AddNoteToBudgetResult } from './add-note-result.interface';

describe('AddNoteToBudgetHandler', () => {
  let handler: AddNoteToBudgetHandler;
  let mockTools: HandlerTools;
  let mockContext: FunctionContext;
  let mockRepository: jest.Mocked<Repository<BudgetNote>>;
  let mockLogger: any;

  beforeEach(() => {
    // Create mock logger
    mockLogger = {
      log: jest.fn(),
    };

    // Create mock repository
    mockRepository = {
      getDocumentById: jest.fn(),
      getDocuments: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      write: jest.fn(),
      delete: jest.fn(),
      getUserDocuments: jest.fn(),
      performTransaction: jest.fn(),
    } as jest.Mocked<Repository<BudgetNote>>;

    // Create mock tools
    mockTools = {
      Logger: mockLogger,
      getRepository: jest.fn().mockReturnValue(mockRepository),
    };

    // Create mock context
    mockContext = {
      auth: {
        uid: 'user-123',
        email: 'test@example.com',
      },
    } as FunctionContext;

    // Create handler instance
    handler = new AddNoteToBudgetHandler();
  });

  describe('execute', () => {
    it('should successfully create a note with valid command', async () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Test note content',
        'john.doe@example.com',
        'Test Title'
      );

      const createdNote: BudgetNote = {
        id: 'note-789',
        orgId: 'org-123',
        budgetId: 'budget-456',
        content: 'Test note content',
        author: 'john.doe@example.com',
        title: 'Test Title',
        isPinned: false,
        createdOn: new Date(),
        updatedOn: new Date(),
        createdBy: 'user-123',
      };

      mockRepository.create.mockResolvedValue(createdNote);

      const result = await handler.execute(command, mockContext, mockTools);

      expect(result.success).toBe(true);
      expect(result.noteId).toBe('note-789');
      expect(result.error).toBeUndefined();
      expect(result.validationErrors).toBeUndefined();
      expect(mockRepository.create).toHaveBeenCalledTimes(1);
      expect(mockTools.getRepository).toHaveBeenCalledWith(
        'orgs/org-123/budgets/budget-456/notes'
      );
    });

    it('should trim whitespace from content and author', async () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        '  Test note content  ',
        '  john.doe@example.com  ',
        '  Test Title  '
      );

      const createdNote: BudgetNote = {
        id: 'note-789',
        orgId: 'org-123',
        budgetId: 'budget-456',
        content: 'Test note content',
        author: 'john.doe@example.com',
        title: 'Test Title',
        isPinned: false,
        createdOn: new Date(),
        updatedOn: new Date(),
        createdBy: 'user-123',
      };

      mockRepository.create.mockResolvedValue(createdNote);

      await handler.execute(command, mockContext, mockTools);

      const createCall = mockRepository.create.mock.calls[0][0];
      expect(createCall.content).toBe('Test note content');
      expect(createCall.author).toBe('john.doe@example.com');
      expect(createCall.title).toBe('Test Title');
    });

    it('should set createdBy from context auth', async () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Test note content',
        'john.doe@example.com'
      );

      const createdNote: BudgetNote = {
        id: 'note-789',
        orgId: 'org-123',
        budgetId: 'budget-456',
        content: 'Test note content',
        author: 'john.doe@example.com',
        isPinned: false,
        createdOn: new Date(),
        updatedOn: new Date(),
        createdBy: 'user-123',
      };

      mockRepository.create.mockResolvedValue(createdNote);

      await handler.execute(command, mockContext, mockTools);

      const createCall = mockRepository.create.mock.calls[0][0];
      expect(createCall.createdBy).toBe('user-123');
    });

    it('should fallback to author when context.auth is not available', async () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Test note content',
        'john.doe@example.com'
      );

      const createdNote: BudgetNote = {
        id: 'note-789',
        orgId: 'org-123',
        budgetId: 'budget-456',
        content: 'Test note content',
        author: 'john.doe@example.com',
        isPinned: false,
        createdOn: new Date(),
        updatedOn: new Date(),
        createdBy: 'john.doe@example.com',
      };

      mockRepository.create.mockResolvedValue(createdNote);

      const contextWithoutAuth = {} as FunctionContext;

      await handler.execute(command, contextWithoutAuth, mockTools);

      const createCall = mockRepository.create.mock.calls[0][0];
      expect(createCall.createdBy).toBe('john.doe@example.com');
    });

    it('should return validation errors for invalid command', async () => {
      const command = new AddNoteToBudgetCommand(
        '',
        'budget-456',
        '',
        'john.doe@example.com'
      );

      const result = await handler.execute(command, mockContext, mockTools);

      expect(result.success).toBe(false);
      expect(result.error).toBe('Command validation failed');
      expect(result.validationErrors).toBeDefined();
      expect(result.validationErrors!.length).toBeGreaterThan(0);
      expect(result.noteId).toBeUndefined();
      expect(mockRepository.create).not.toHaveBeenCalled();
    });

    it('should handle repository errors gracefully', async () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Test note content',
        'john.doe@example.com'
      );

      const error = new Error('Database connection failed');
      mockRepository.create.mockRejectedValue(error);

      const result = await handler.execute(command, mockContext, mockTools);

      expect(result.success).toBe(false);
      expect(result.error).toBe(
        'Failed to create note: Database connection failed'
      );
      expect(result.noteId).toBeUndefined();
    });

    it('should handle non-Error exceptions', async () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Test note content',
        'john.doe@example.com'
      );

      mockRepository.create.mockRejectedValue('String error');

      const result = await handler.execute(command, mockContext, mockTools);

      expect(result.success).toBe(false);
      expect(result.error).toBe(
        'Failed to create note: Unknown error occurred'
      );
    });

    it('should create note with isPinned set to true', async () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Important note',
        'john.doe@example.com',
        'Critical Update',
        true
      );

      const createdNote: BudgetNote = {
        id: 'note-789',
        orgId: 'org-123',
        budgetId: 'budget-456',
        content: 'Important note',
        author: 'john.doe@example.com',
        title: 'Critical Update',
        isPinned: true,
        createdOn: new Date(),
        updatedOn: new Date(),
        createdBy: 'user-123',
      };

      mockRepository.create.mockResolvedValue(createdNote);

      const result = await handler.execute(command, mockContext, mockTools);

      expect(result.success).toBe(true);
      const createCall = mockRepository.create.mock.calls[0][0];
      expect(createCall.isPinned).toBe(true);
    });

    it('should log execution steps', async () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Test note content',
        'john.doe@example.com'
      );

      const createdNote: BudgetNote = {
        id: 'note-789',
        orgId: 'org-123',
        budgetId: 'budget-456',
        content: 'Test note content',
        author: 'john.doe@example.com',
        isPinned: false,
        createdOn: new Date(),
        updatedOn: new Date(),
        createdBy: 'user-123',
      };

      mockRepository.create.mockResolvedValue(createdNote);

      await handler.execute(command, mockContext, mockTools);

      expect(mockLogger.log).toHaveBeenCalled();
      expect(mockLogger.log.mock.calls.length).toBeGreaterThan(0);
    });

    it('should set createdOn and updatedOn timestamps', async () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Test note content',
        'john.doe@example.com'
      );

      const createdNote: BudgetNote = {
        id: 'note-789',
        orgId: 'org-123',
        budgetId: 'budget-456',
        content: 'Test note content',
        author: 'john.doe@example.com',
        isPinned: false,
        createdOn: new Date(),
        updatedOn: new Date(),
        createdBy: 'user-123',
      };

      mockRepository.create.mockResolvedValue(createdNote);

      await handler.execute(command, mockContext, mockTools);

      const createCall = mockRepository.create.mock.calls[0][0];
      expect(createCall.createdOn).toBeInstanceOf(Date);
      expect(createCall.updatedOn).toBeInstanceOf(Date);
    });
  });
});
