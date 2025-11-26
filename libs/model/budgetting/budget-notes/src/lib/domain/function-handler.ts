import { ICommandHandler } from './icommand-handler';

export abstract class FunctionHandler<TCommand, TResult> implements ICommandHandler<TCommand, TResult> {
  abstract execute(command: TCommand): Promise<TResult>;
}
