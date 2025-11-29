interface CommandHandler<TCommand> {
  execute(command: TCommand, toolkit: any): Promise<void>;
}
