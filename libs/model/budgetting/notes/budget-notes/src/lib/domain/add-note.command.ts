export class AddNoteToBudget {
    constructor(
        public readonly budgetID: string,
        public readonly content: string,
        public readonly authorID: string,
        public readonly CreateAt: Date = new Date()
    ) {}
}

export interface AddNoteToBudgetResult {
    noteId: string,
}
