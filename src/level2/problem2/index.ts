export type DowntimeLogs = [Date, Date][];

export function merge(...args: DowntimeLogs[]): DowntimeLogs {
  // Flatten all downtime periods from all input arrays
  const periods: [Date, Date][] = [];

  for (const logs of args) {
    periods.push(...logs);
  }

  // Sort by start time
  periods.sort((a, b) => a[0].getTime() - b[0].getTime());

  // Merge overlapping periods
  const result: [Date, Date][] = [];

  for (const period of periods) {
    if (result.length === 0) {
      result.push([new Date(period[0]), new Date(period[1])]);
    } else {
      const last = result[result.length - 1];

      // If current period overlaps or is adjacent to the last one
      if (period[0].getTime() <= last[1].getTime()) {
        // Merge by extending the end time if needed
        if (period[1].getTime() > last[1].getTime()) {
          last[1] = new Date(period[1]);
        }
      } else {
        // No overlap, add as new period
        result.push([new Date(period[0]), new Date(period[1])]);
      }
    }
  }

  return result;
}
