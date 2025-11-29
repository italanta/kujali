# Budget Notes Library

**Library**: `@app/model/budgetting/notes/budget-notes`
**Location**: `libs/model/budgetting/notes/budget-notes/`

This library provides models, commands, and handlers for managing notes attached to budgets in the Kujali application.

## Overview

Budget notes allow users to document important information, decisions, or context related to specific budgets. This feature follows the CQRS (Command Query Responsibility Segregation) architectural pattern.

## Structure

```
budget-notes/
├── src/
│   ├── index.ts                          # Public API exports
│   └── lib/
│       ├── budget-note.interface.ts      # Core BudgetNote model
│       └── domain/                        # CQRS domain layer
│           ├── command-handler.interface.ts      # Generic command handler interface
│           ├── add-note.command.ts              # Add note command
│           ├── add-note.command.spec.ts         # Command tests
│           ├── add-note-result.interface.ts     # Result type
│           ├── add-note.handler.ts              # Command handler
│           ├── add-note.handler.spec.ts         # Handler tests
│           └── index.ts                         # Domain exports
```

## Features

### BudgetNote Model

The `BudgetNote` interface extends `IObject` and includes:

- `orgId`: Organization identifier
- `budgetId`: Parent budget identifier
- `content`: Note content (max 5000 characters)
- `author`: Creator's name or email
- `title`: Optional note title (max 200 characters)
- `isPinned`: Whether the note is pinned

### CQRS Implementation

#### Command: `AddNoteToBudgetCommand`

Encapsulates the intent to create a new budget note.

**Features:**

- Built-in validation
- Immutable properties (readonly)
- Max content length: 5000 characters
- Max title length: 200 characters

**Usage:**

```typescript
const command = new AddNoteToBudgetCommand('org-123', 'budget-456', 'This budget includes a 10% contingency for unforeseen expenses', 'jane.doe@example.com', 'Contingency Note', false);

if (command.isValid()) {
  // Execute command
}
```

#### Handler: `AddNoteToBudgetHandler`

Processes the `AddNoteToBudgetCommand` and persists notes to Firestore.

**Features:**

- Command validation
- Repository pattern for data access
- Comprehensive error handling
- Structured logging
- Result type for success/failure

**Firestore Path:**

```
orgs/{orgId}/budgets/{budgetId}/notes/{noteId}
```

**Usage:**

```typescript
const handler = new AddNoteToBudgetHandler();
const result = await handler.execute(command, context, tools);

if (result.success) {
  console.log('Note created with ID:', result.noteId);
} else {
  console.error('Failed:', result.error);
}
```

## Testing

The library includes comprehensive unit tests:

### Command Tests (`add-note.command.spec.ts`)

- Constructor initialization
- Validation rules (required fields, max lengths)
- Edge cases (whitespace, boundaries)
- Multiple validation errors

### Handler Tests (`add-note.handler.spec.ts`)

- Successful note creation
- Validation failure handling
- Repository error handling
- Context integration (auth)
- Logging verification

**Run tests:**

```bash
nx test model-budgetting-notes-budget-notes
```

## Integration

### In Cloud Functions

```typescript
import { AddNoteToBudgetCommand, AddNoteToBudgetHandler } from '@app/model/budgetting/notes/budget-notes';
import { RestRegistrar } from '@ngfi/functions';
import { KujaliFunction } from '../environments/kujali-func.class';

const addNoteToBudgetHandler = new AddNoteToBudgetHandler();

export const addNoteToBudget = new KujaliFunction('addNoteToBudget', new RestRegistrar(), [], addNoteToBudgetHandler).build();
```

### In Angular Services

```typescript
import { AddNoteToBudgetCommand } from '@app/model/budgetting/notes/budget-notes';

// Call the cloud function
const command = new AddNoteToBudgetCommand(orgId, budgetId, content, author);
const result = await this.functions.httpsCallable('addNoteToBudget')(command);
```

## Architecture Patterns

### CQRS (Command Query Responsibility Segregation)

This library implements the Command side of CQRS:

- **Command**: Represents an intent to change state (`AddNoteToBudgetCommand`)
- **Handler**: Executes the command and performs the state change (`AddNoteToBudgetHandler`)
- **Result**: Provides feedback on the operation (`AddNoteToBudgetResult`)

### Repository Pattern

Data access is abstracted through the `Repository` interface:

- Decouples business logic from data access
- Enables testing with mock repositories
- Consistent data access patterns across the application

### Dependency Injection

The handler receives dependencies via the `HandlerTools` parameter:

- `Logger`: For structured logging
- `getRepository`: Factory function for repository access

## Deployment

When deploying to Firebase Cloud Functions:

1. Add the handler to your functions app
2. Build the functions package
3. Deploy using Firebase CLI

```bash
nx build kujali-functions
node tools/scripts/build-gc-functions-package.js
firebase deploy --only functions:addNoteToBudget
```

## Related Libraries

- `@iote/cqrs`: Base CQRS interfaces and classes
- `@ngfi/functions`: Firebase Function handlers
- `@iote/bricks`: Core types (IObject)
- `@app/model/finance/planning/budgets`: Budget models

## License

Part of the Kujali project.
