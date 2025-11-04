let processRandom = Math.floor(Math.random() * 0xffffffff);
let processCounter = Math.floor(Math.random() * 0xffffff);

export class ObjectId {
  private data: Buffer;

  constructor(type: number, timestamp: number) {
    this.data = Buffer.allocUnsafe(14);

    // Byte 0: type (1 byte)
    this.data.writeUInt8(type, 0);

    // Bytes 1-6: timestamp (6 bytes)
    const timestampHigh = Math.floor(timestamp / 0x100000000);
    this.data.writeUInt16BE(timestampHigh, 1);
    this.data.writeUInt32BE(timestamp & 0xffffffff, 3);

    // Bytes 7-10: random (4 bytes)
    this.data.writeUInt32BE(processRandom, 7);

    // Bytes 11-13: counter (3 bytes)
    this.data.writeUIntBE(processCounter, 11, 3);
    processCounter = (processCounter + 1) & 0xffffff;
  }

  static generate(type?: number): ObjectId {
    return new ObjectId(type ?? 0, Date.now());
  }

  toString(encoding?: "hex" | "base64"): string {
    return this.data.toString(encoding ?? "hex");
  }
}
