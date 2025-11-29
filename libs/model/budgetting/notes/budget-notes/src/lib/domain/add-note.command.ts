/**
 * Encapsulates the necessary data to add a note to a specific budget.
 * This class serves as the command contract for the 'Add Note to Budget' operation.
 */
export class AddNoteToBudgetCommand {
    constructor(
        public readonly budgetId: string,
        public readonly content: string,
        public readonly userId: string
    ) {}
}