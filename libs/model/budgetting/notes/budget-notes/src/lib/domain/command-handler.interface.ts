/**
 * @interface ICommandHandler
 *
 * Generic interface for command handlers in the CQRS pattern.
 * All command handlers should implement this interface.
 *
 * @template TCommand - The type of command this handler processes
 *
 * @example
 * ```typescript
 * class MyCommandHandler implements ICommandHandler<MyCommand> {
 *   async execute(command: MyCommand): Promise<void> {
 *     // Handle the command
 *   }
 * }
 * ```
 */
export interface ICommandHandler<TCommand> {
  /**
   * Executes the command
   *
   * @param command - The command to execute
   * @returns A promise that resolves when the command has been executed
   * @throws Error if the command execution fails
   */
  execute(command: TCommand): Promise<void>;
}
