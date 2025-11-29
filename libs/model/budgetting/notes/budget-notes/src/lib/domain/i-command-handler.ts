export interface ICommandHandler<TCommand = any, TResult = any> {
  execute(command: TCommand, toolkit?: any): Promise<TResult>;
}

