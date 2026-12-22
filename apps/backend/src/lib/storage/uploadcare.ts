import { refused, type Storage } from "./storage"

export type UploadcareOptions = {
  publicKey: string
  secretKey: string
  /** Where files are served: the project's CDN address; empty: https://ucarecdn.com. */
  cdn: string
}

/** Uploadcare: it names each file itself, and its CDN serves them. */
export function uploadcareStorage(options: UploadcareOptions): Storage {
  const cdn = options.cdn.replace(/\/$/, "") || "https://ucarecdn.com"

  return {
    async put(key, file) {
      const form = new FormData()
      form.set("UPLOADCARE_PUB_KEY", options.publicKey)
      form.set("UPLOADCARE_STORE", "1")
      form.set("file", file, key.split("/").pop())
      const res = await fetch("https://upload.uploadcare.com/base/", {
        method: "POST",
        body: form,
      })
      if (!res.ok) throw await refused("Uploadcare", res)
      const { file: id } = (await res.json()) as { file?: string }
      if (!id) throw new Error("Uploadcare didn't return a file ID")
      return id
    },
    async get(key) {
      return Response.redirect(`${cdn}/${encodeURIComponent(key)}/`, 302)
    },
    async remove(key) {
      const res = await fetch(
        `https://api.uploadcare.com/files/${encodeURIComponent(key)}/storage/`,
        {
          method: "DELETE",
          headers: {
            accept: "application/vnd.uploadcare-v0.7+json",
            authorization: `Uploadcare.Simple ${options.publicKey}:${options.secretKey}`,
          },
        }
      )
      if (!res.ok && res.status !== 404) throw await refused("Uploadcare", res)
    },
  }
}
