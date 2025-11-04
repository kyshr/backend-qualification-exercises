export type Value =
  | string
  | number
  | boolean
  | null
  | undefined
  | Date
  | Buffer
  | Map<unknown, unknown>
  | Set<unknown>
  | Array<Value>
  | { [key: string]: Value };

/**
 * Transforms JavaScript scalars and objects into JSON
 * compatible objects.
 */
export function serialize(value: Value): unknown {
  // null and undefined
  if (value === null || value === undefined) {
    return value;
  }

  // Date
  if (value instanceof Date) {
    return { __t: "Date", __v: value.getTime() };
  }

  // Buffer
  if (value instanceof Buffer) {
    return { __t: "Buffer", __v: Array.from(value) };
  }

  // Map
  if (value instanceof Map) {
    return {
      __t: "Map",
      __v: Array.from(value.entries()).map(([k, v]) => [
        serialize(k as Value),
        serialize(v as Value),
      ]),
    };
  }

  // Set
  if (value instanceof Set) {
    return {
      __t: "Set",
      __v: Array.from(value).map((v) => serialize(v as Value)),
    };
  }

  // Array
  if (Array.isArray(value)) {
    return value.map((v) => serialize(v));
  }

  // Plain objects
  if (typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const key in value) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        result[key] = serialize(value[key]);
      }
    }
    return result;
  }

  // Primitives (string, number, boolean)
  return value;
}

/**
 * Transforms JSON compatible scalars and objects into JavaScript
 * scalar and objects.
 */
export function deserialize<T = unknown>(value: unknown): T {
  // null and undefined
  if (value === null || value === undefined) {
    return value as T;
  }

  // Wrapper objects
  if (
    typeof value === "object" &&
    value !== null &&
    "__t" in value &&
    "__v" in value
  ) {
    const wrapper = value as { __t: string; __v: unknown };

    switch (wrapper.__t) {
      case "Date":
        return new Date(wrapper.__v as number) as T;
      case "Buffer":
        return Buffer.from(wrapper.__v as number[]) as T;
      case "Set":
        return new Set(
          (wrapper.__v as unknown[]).map((v) => deserialize(v))
        ) as T;
      case "Map":
        return new Map(
          (wrapper.__v as [unknown, unknown][]).map(([k, v]) => [
            deserialize(k),
            deserialize(v),
          ])
        ) as T;
    }
  }

  // Array
  if (Array.isArray(value)) {
    return value.map((v) => deserialize(v)) as T;
  }

  // Plain objects
  if (typeof value === "object") {
    const result: Record<string, unknown> = {};
    for (const key in value) {
      if (Object.prototype.hasOwnProperty.call(value, key)) {
        result[key] = deserialize(value[key as keyof typeof value]);
      }
    }
    return result as T;
  }

  // Primitives (string, number, boolean)
  return value as T;
}
