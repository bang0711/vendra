import { createHash, createHmac } from "node:crypto"

import { S3Client } from "bun"

import { refused, type Storage } from "./storage"

export type S3Options = {
  /** Empty: Amazon S3 itself. */
  endpoint: string
  region: string
  bucket: string
  accessKeyId: string
  secretAccessKey: string
}

/** Any S3-compatible storage: Amazon S3, Google Cloud Storage, R2, B2, Spaces, Wasabi, RustFS, MinIO. */
export function s3Storage(options: S3Options): Storage {
  const client = new S3Client({
    bucket: options.bucket,
    accessKeyId: options.accessKeyId,
    secretAccessKey: options.secretAccessKey,
    endpoint: options.endpoint || undefined,
    region: options.region || undefined,
  })

  return {
    async put(key, file) {
      await client.write(key, file, { type: file.type })
      return key
    },
    async get(key) {
      // Streamed through the API, so the bucket can stay private.
      const res = await fetch(client.presign(key, { expiresIn: 60 }))
      if (res.status === 404) return null
      if (!res.ok) throw await refused("The storage", res)
      const headers = new Headers()
      for (const name of ["content-type", "content-length"]) {
        const value = res.headers.get(name)
        if (value) headers.set(name, value)
      }
      return new Response(res.body, { headers })
    },
    async remove(key) {
      await client.delete(key)
    },
  }
}

const sha256 = (data: string) => createHash("sha256").update(data).digest("hex")
const hmac = (key: string | Buffer, data: string) =>
  createHmac("sha256", key).update(data).digest()

/**
 * Creates the bucket; fine when it's there already. Bun's S3 client can't, so this signs the
 * one request itself (AWS Signature Version 4). Only for the built-in RustFS.
 */
export async function createBucket(options: S3Options) {
  const url = new URL(
    `${options.endpoint.replace(/\/$/, "")}/${options.bucket}`
  )
  const region = options.region || "us-east-1"
  const date = new Date().toISOString().replace(/[-:]|\.\d{3}/g, "")
  const day = date.slice(0, 8)
  const payload = sha256("")
  const headers: Record<string, string> = {
    host: url.host,
    "x-amz-content-sha256": payload,
    "x-amz-date": date,
  }
  const names = Object.keys(headers).sort()
  const request = [
    "PUT",
    url.pathname,
    "",
    names.map((name) => `${name}:${headers[name]}\n`).join(""),
    names.join(";"),
    payload,
  ].join("\n")
  const scope = `${day}/${region}/s3/aws4_request`
  const key = ["s3", "aws4_request"].reduce(
    (k, part) => hmac(k, part),
    hmac(hmac(`AWS4${options.secretAccessKey}`, day), region)
  )
  const signature = createHmac("sha256", key)
    .update(["AWS4-HMAC-SHA256", date, scope, sha256(request)].join("\n"))
    .digest("hex")
  const res = await fetch(url, {
    method: "PUT",
    headers: {
      ...headers,
      authorization: `AWS4-HMAC-SHA256 Credential=${options.accessKeyId}/${scope}, SignedHeaders=${names.join(";")}, Signature=${signature}`,
    },
  })
  // 409: it exists (BucketAlreadyOwnedByYou).
  if (!res.ok && res.status !== 409) throw await refused("RustFS", res)
}
