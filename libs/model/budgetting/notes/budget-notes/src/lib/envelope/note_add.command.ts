//This code hold the data, it acts as a storage or a 'container' for your data

export class AddNoteToBudgetCommand {
    constructor(public readonly budgetId: string, public readonly content: string) {}
  }