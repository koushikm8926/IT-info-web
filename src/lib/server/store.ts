import "server-only";
import { mkdir, readFile, rename, unlink, writeFile } from "node:fs/promises";
import path from "node:path";
import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import {
  DeleteCommand,
  DynamoDBDocumentClient,
  GetCommand,
  PutCommand,
  QueryCommand,
  UpdateCommand,
} from "@aws-sdk/lib-dynamodb";
import {
  DeleteObjectCommand,
  GetObjectCommand,
  PutObjectCommand,
  S3Client,
} from "@aws-sdk/client-s3";
import type { Status, Submission } from "@/lib/submissions";

export interface Store {
  add(item: Submission): Promise<void>;
  /** Newest first, at most `limit`. */
  list(limit: number): Promise<Submission[]>;
  get(id: string): Promise<Submission | undefined>;
  setStatus(id: string, status: Status): Promise<void>;
  remove(id: string): Promise<void>;
  putFile(key: string, body: Uint8Array): Promise<void>;
  getFile(key: string): Promise<Uint8Array>;
  removeFile(key: string): Promise<void>;
  /** Counts a hit in the current time window and returns the running total. */
  hit(key: string, windowSeconds: number): Promise<number>;
}

const windowId = (seconds: number) => Math.floor(Date.now() / 1000 / seconds);

/* ---------------------------------------------------------------- AWS -- */

function awsStore(table: string, bucket: string): Store {
  const db = DynamoDBDocumentClient.from(new DynamoDBClient({}), {
    marshallOptions: { removeUndefinedValues: true },
  });
  const s3 = new S3Client({});
  const key = (id: string) => ({ pk: "SUBMISSION", sk: id });

  return {
    async add(item) {
      await db.send(
        new PutCommand({ TableName: table, Item: { ...key(item.id), ...item } })
      );
    },
    async list(limit) {
      const items: Submission[] = [];
      let start: Record<string, unknown> | undefined;
      do {
        const page = await db.send(
          new QueryCommand({
            TableName: table,
            KeyConditionExpression: "pk = :pk",
            ExpressionAttributeValues: { ":pk": "SUBMISSION" },
            ScanIndexForward: false,
            Limit: limit - items.length,
            ExclusiveStartKey: start,
          })
        );
        items.push(...((page.Items ?? []) as Submission[]));
        start = page.LastEvaluatedKey;
      } while (start && items.length < limit);
      return items;
    },
    async get(id) {
      const res = await db.send(new GetCommand({ TableName: table, Key: key(id) }));
      return res.Item as Submission | undefined;
    },
    async setStatus(id, status) {
      await db.send(
        new UpdateCommand({
          TableName: table,
          Key: key(id),
          UpdateExpression: "SET #s = :s",
          ConditionExpression: "attribute_exists(pk)",
          ExpressionAttributeNames: { "#s": "status" },
          ExpressionAttributeValues: { ":s": status },
        })
      );
    },
    async remove(id) {
      await db.send(new DeleteCommand({ TableName: table, Key: key(id) }));
    },
    async putFile(fileKey, body) {
      await s3.send(new PutObjectCommand({ Bucket: bucket, Key: fileKey, Body: body }));
    },
    async getFile(fileKey) {
      const res = await s3.send(new GetObjectCommand({ Bucket: bucket, Key: fileKey }));
      return res.Body!.transformToByteArray();
    },
    async removeFile(fileKey) {
      await s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: fileKey }));
    },
    async hit(name, seconds) {
      const w = windowId(seconds);
      const res = await db.send(
        new UpdateCommand({
          TableName: table,
          Key: { pk: `RATE#${name}`, sk: String(w) },
          UpdateExpression: "ADD hits :one SET expiresAt = :ttl",
          ExpressionAttributeValues: { ":one": 1, ":ttl": (w + 2) * seconds },
          ReturnValues: "UPDATED_NEW",
        })
      );
      return Number(res.Attributes?.hits ?? 1);
    },
  };
}

/* ------------------------------------------- Local files (dev only) -- */

function localStore(): Store {
  const dir = path.join(process.cwd(), ".data");
  const db = path.join(dir, "submissions.json");
  const file = (key: string) => path.join(dir, path.basename(key));
  const hits = new Map<string, number>();
  let queue: Promise<unknown> = Promise.resolve();

  const read = async (): Promise<Submission[]> => {
    try {
      return JSON.parse(await readFile(db, "utf8"));
    } catch (error) {
      if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
      throw error;
    }
  };
  // One write at a time, so simultaneous submissions can't overwrite each other.
  const change = (fn: (items: Submission[]) => Submission[]) => {
    const run = queue.then(async () => {
      const next = fn(await read());
      await mkdir(dir, { recursive: true });
      await writeFile(`${db}.tmp`, JSON.stringify(next, null, 2));
      await rename(`${db}.tmp`, db);
    });
    queue = run.catch(() => {});
    return run;
  };

  return {
    add: (item) => change((items) => [...items, item]),
    list: async (limit) =>
      (await read()).sort((a, b) => (a.id < b.id ? 1 : -1)).slice(0, limit),
    get: async (id) => (await read()).find((i) => i.id === id),
    setStatus: (id, status) =>
      change((items) => items.map((i) => (i.id === id ? { ...i, status } : i))),
    remove: (id) => change((items) => items.filter((i) => i.id !== id)),
    async putFile(key, body) {
      await mkdir(dir, { recursive: true });
      await writeFile(file(key), body);
    },
    getFile: (key) => readFile(file(key)),
    removeFile: (key) => unlink(file(key)),
    async hit(name, seconds) {
      const k = `${name}:${windowId(seconds)}`;
      const n = (hits.get(k) ?? 0) + 1;
      hits.set(k, n);
      return n;
    },
  };
}

let store: Store | undefined;

/** AWS when configured; local files in development; otherwise a loud error. */
export function getStore(): Store {
  if (store) return store;
  const { SUBMISSIONS_TABLE, RESUMES_BUCKET } = process.env;
  if (SUBMISSIONS_TABLE && RESUMES_BUCKET) {
    store = awsStore(SUBMISSIONS_TABLE, RESUMES_BUCKET);
  } else if (process.env.NODE_ENV !== "production") {
    store = localStore();
  } else {
    throw new Error("SUBMISSIONS_TABLE and RESUMES_BUCKET must be set in production.");
  }
  return store;
}
