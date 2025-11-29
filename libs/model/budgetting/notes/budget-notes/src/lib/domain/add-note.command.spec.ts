import { AddNoteToBudgetCommand } from './add-note.command';

describe('AddNoteToBudgetCommand', () => {
  describe('constructor', () => {
    it('should create a command with all required fields', () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'This is a test note',
        'john.doe@example.com'
      );

      expect(command.orgId).toBe('org-123');
      expect(command.budgetId).toBe('budget-456');
      expect(command.content).toBe('This is a test note');
      expect(command.author).toBe('john.doe@example.com');
      expect(command.isPinned).toBe(false);
    });

    it('should create a command with optional fields', () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'This is a test note',
        'john.doe@example.com',
        'Test Title',
        true
      );

      expect(command.title).toBe('Test Title');
      expect(command.isPinned).toBe(true);
    });
  });

  describe('validate', () => {
    it('should return empty array for valid command', () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'This is a valid note',
        'john.doe@example.com'
      );

      const errors = command.validate();

      expect(errors).toEqual([]);
    });

    it('should return error when orgId is empty', () => {
      const command = new AddNoteToBudgetCommand(
        '',
        'budget-456',
        'Note content',
        'john.doe@example.com'
      );

      const errors = command.validate();

      expect(errors).toContain('Organization ID is required');
    });

    it('should return error when orgId is only whitespace', () => {
      const command = new AddNoteToBudgetCommand(
        '   ',
        'budget-456',
        'Note content',
        'john.doe@example.com'
      );

      const errors = command.validate();

      expect(errors).toContain('Organization ID is required');
    });

    it('should return error when budgetId is empty', () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        '',
        'Note content',
        'john.doe@example.com'
      );

      const errors = command.validate();

      expect(errors).toContain('Budget ID is required');
    });

    it('should return error when content is empty', () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        '',
        'john.doe@example.com'
      );

      const errors = command.validate();

      expect(errors).toContain('Note content cannot be empty');
    });

    it('should return error when content is only whitespace', () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        '   ',
        'john.doe@example.com'
      );

      const errors = command.validate();

      expect(errors).toContain('Note content cannot be empty');
    });

    it('should return error when author is empty', () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Note content',
        ''
      );

      const errors = command.validate();

      expect(errors).toContain('Author is required');
    });

    it('should return error when content exceeds 5000 characters', () => {
      const longContent = 'a'.repeat(5001);
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        longContent,
        'john.doe@example.com'
      );

      const errors = command.validate();

      expect(errors).toContain('Note content cannot exceed 5000 characters');
    });

    it('should return error when title exceeds 200 characters', () => {
      const longTitle = 'a'.repeat(201);
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Note content',
        'john.doe@example.com',
        longTitle
      );

      const errors = command.validate();

      expect(errors).toContain('Note title cannot exceed 200 characters');
    });

    it('should return multiple errors when multiple fields are invalid', () => {
      const command = new AddNoteToBudgetCommand('', '', '', '');

      const errors = command.validate();

      expect(errors.length).toBeGreaterThan(1);
      expect(errors).toContain('Organization ID is required');
      expect(errors).toContain('Budget ID is required');
      expect(errors).toContain('Note content cannot be empty');
      expect(errors).toContain('Author is required');
    });

    it('should allow content at exactly 5000 characters', () => {
      const maxContent = 'a'.repeat(5000);
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        maxContent,
        'john.doe@example.com'
      );

      const errors = command.validate();

      expect(errors).not.toContain(
        'Note content cannot exceed 5000 characters'
      );
    });

    it('should allow title at exactly 200 characters', () => {
      const maxTitle = 'a'.repeat(200);
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Note content',
        'john.doe@example.com',
        maxTitle
      );

      const errors = command.validate();

      expect(errors).not.toContain('Note title cannot exceed 200 characters');
    });
  });

  describe('isValid', () => {
    it('should return true for valid command', () => {
      const command = new AddNoteToBudgetCommand(
        'org-123',
        'budget-456',
        'Valid note content',
        'john.doe@example.com'
      );

      expect(command.isValid()).toBe(true);
    });

    it('should return false for invalid command', () => {
      const command = new AddNoteToBudgetCommand(
        '',
        'budget-456',
        'Note content',
        'john.doe@example.com'
      );

      expect(command.isValid()).toBe(false);
    });
  });
});
