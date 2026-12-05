/** A single-purpose application operation. Presentation calls `execute` only. */
export interface UseCase<Input, Output> {
  execute(input: Input): Promise<Output>;
}
