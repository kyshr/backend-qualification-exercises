export class ExecutionCache<TInputs extends Array<unknown>, TOutput> {
  private cache = new Map<string, Promise<TOutput>>();

  constructor(
    private readonly handler: (...args: TInputs) => Promise<TOutput>
  ) {}

  async fire(key: string, ...args: TInputs): Promise<TOutput> {
    // Return cached promise if it exists
    if (this.cache.has(key)) {
      return this.cache.get(key)!;
    }

    // Execute handler and create promise
    const promise = this.handler(...args);

    // Store promise in cache for future requests
    this.cache.set(key, promise);

    return promise;
  }
}
