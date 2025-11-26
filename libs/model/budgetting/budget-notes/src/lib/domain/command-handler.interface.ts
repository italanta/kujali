/**
 * Generic interface for command handlers
 * @template TCommand - The command type this handler processes
 */
export interface ICommandHandler<TCommand> {
  /**
   * Execute the command
   * @param command - The command to execute
   * @returns Promise that resolves when execution is complete
   */
  execute(command: TCommand): Promise<void>;
}
