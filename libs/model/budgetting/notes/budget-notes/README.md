# Budget Notes Library

This library provides domain logic for managing notes associated with budgets in the Kujali budgeting system. It implements the Command Query Responsibility Segregation (CQRS) pattern for handling budget note operations.

## Components

### Command
- **AddNoteToBudgetCommand**: Represents a command to add a new note to a specific budget within an organization. It contains:
  - `orgId`: The organization identifier
  - `budgetId`: The budget identifier
  - `content`: The text content of the note

### Handler
- **AddNoteToBudgetHandler**: Handles the `AddNoteToBudgetCommand` by validating the input and creating a new note in the database. It performs basic validation to ensure note content is not empty and stores the note under the path `orgs/{orgId}/budgets/{budgetId}/notes`.

### Models
- **Note**: Interface defining the structure of a budget note:
  - `id`: Unique identifier for the note
  - `content`: The text content of the note
  - `createdAt`: Timestamp when the note was created
  - `createdBy`: User ID of the note creator

## Usage

This library is designed to be used within the CQRS framework of the application. The command and handler can be injected into services or used directly in function handlers.

## Running unit tests

Run `nx test model-budgetting-notes-budget-notes` to execute the unit tests via [Jest](https://jestjs.io).

## Running lint

Run `nx lint model-budgetting-notes-budget-notes` to execute the lint via [ESLint](https://eslint.org/).
