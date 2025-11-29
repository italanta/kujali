/**
 * 
 * so here i amde it to enclose all data i will need for the operation
 */
export class AddNoteToBudgetCommand {

    constructor(
        public readonly budgetId: string,
        public readonly content: string,
        public readonly orgId: string,
        public readonly userId: string
    ) { }
}
