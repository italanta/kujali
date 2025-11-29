export abstract class FunctionHandler<TCommand, TResult>
  implements CommandHandler<TCommand>
{
  abstract execute(command: TCommand, toolkit?: any): Promise<TResult>;
}
