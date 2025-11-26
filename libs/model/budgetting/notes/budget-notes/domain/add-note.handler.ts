import { FunctionHandler } from "@ngfi/functions";
import { HandlerTools } from '@iote/cqrs';
// import { HandlerTools } from "../../../../../util/iote/cqrs/src";
import AddNoteToBudgetCommand from "./add-note.command";
import { AddNoteToBudgetResult } from "./add-note.result";

interface CommandHandler<TCommand> {
  execute: (command: TCommand)=> Promise<void>
}


export default class AddNoteToBudgetHandler extends FunctionHandler<AddNoteToBudgetCommand, AddNoteToBudgetResult> {

  public async execute ({command, tools, }: { command: AddNoteToBudgetCommand, tools: HandlerTools,}): Promise<AddNoteToBudgetResult> {

    // check that the note is note is undefined or empty
    if (!command.note || command.note.trim() === "") {
      throw new Error("Note cannote be empty");
    }

    // check that the budgetId is not null/undefined
    if (!command.budgetId) {
      throw new Error("budgetId is required");
    }

    const repo = tools.getRepository("BudgetRepository");

    await repo.addNote(command.budgetId, command.budgetId);

    return new AddNoteToBudgetResult(true, "Not added successfully");

  }

}
