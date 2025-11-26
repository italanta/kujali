# @app/model/budgetting/budget-notes

Budget Notes Model Library

## Overview

This library contains models, commands, and handlers for managing notes attached to budgets.

## Features

- BudgetNote model interface
- AddNoteToBudgetCommand - Command for adding notes to budgets
- AddNoteToBudgetHandler - Handler implementing CQRS pattern with validation

## Usage

```typescript
import {
  BudgetNote,
  AddNoteToBudgetCommand,
  AddNoteToBudgetHandler
} from '@app/model/budgetting/budget-notes';
```

## Architecture

Follows the CQRS (Command Query Responsibility Segregation) pattern using FunctionHandler base class.
