import { createHmac } from "node:crypto"

import { refused, type Storage } from "./storage"

export type AzureOptions = {
  account: string
  /** The account key (base64), from the storage account's Access keys. */
  key: string
  container: string
  /** Empty: https://<account>.blob.core.windows.net. */
  endpoint: string
}

const VERSION = "2021-08-06"

/** Azure Blob Storage, through its REST API with Shared Key requests (no SDK). */
export function azureStorage(options: AzureOptions): Storage {
  const base =
    options.endpoint.replace(/\/$/, "") ||
    `https://${options.account}.blob.core.windows.net`

  async function call(method: string, key: string, body?: Blob) {
    const path = key.split("/").map(encodeURIComponent).join("/")
    const url = new URL(`${base}/${options.container}/${path}`)
    const type = body?.type ?? ""
    const headers: Record<string, string> = {
      "x-ms-date": new Date().toUTCString(),
      "x-ms-version": VERSION,
      ...(body ? { "x-ms-blob-type": "BlockBlob" } : {}),
    }
    // https://learn.microsoft.com/rest/api/storageservices/authorize-with-shared-key
    const toSign =
      [method, "", "", body?.size ? String(body.size) : "", "", type]
        .concat(Array(6).fill(""))
        .join("\n") +
      "\n" +
      Object.keys(headers)
        .sort()
        .map((name) => `${name}:${headers[name]}\n`)
        .join("") +
      `/${options.account}${url.pathname}`
    const signature = createHmac("sha256", Buffer.from(options.key, "base64"))
      .update(toSign, "utf8")
      .digest("base64")
    return fetch(url, {
      method,
      body,
      headers: {
        ...headers,
        ...(type ? { "content-type": type } : {}),
        authorization: `SharedKey ${options.account}:${signature}`,
      },
    })
  }

  return {
    async put(key, file) {
      const res = await call("PUT", key, file)
      if (!res.ok) throw await refused("Azure", res)
      return key
    },
    async get(key) {
      const res = await call("GET", key)
      if (res.status === 404) return null
      if (!res.ok) throw await refused("Azure", res)
      const headers = new Headers()
      for (const name of ["content-type", "content-length"]) {
        const value = res.headers.get(name)
        if (value) headers.set(name, value)
      }
      return new Response(res.body, { headers })
    },
    async remove(key) {
      const res = await call("DELETE", key)
      if (!res.ok && res.status !== 404) throw await refused("Azure", res)
    },
  }
}
