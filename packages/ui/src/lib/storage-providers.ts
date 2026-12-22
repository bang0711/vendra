import { Cloud, FolderOpen, HardDrive, Server } from "lucide-react"

import type { Credential } from "@workspace/ui/components/credential-field"
import type { Logo } from "@workspace/ui/components/provider-logo"

export type StorageKind = "disk" | "rustfs" | "s3" | "azure" | "uploadcare"

/** The settings a provider asks for. Without a field, it's empty or fixed by the provider. */
type Fields = {
  endpoint?: Credential
  region?: Credential & { required?: boolean }
  bucket?: Credential
  accessKey?: Credential
  secret?: Credential
}

/**
 * A storage provider, on Admin > Storage and in the installer. `kind` is what the backend runs;
 * the rest only spares the owner from looking up addresses. `endpoint` builds the address from the region, when the
 * provider's follows one.
 */
export type StorageProvider = {
  id: string
  name: string
  description: string
  group: "server" | "cloud"
  kind: StorageKind
  logo: Logo
  fields: Fields
  endpoint?: string | ((region: string) => string)
  region?: string
  /** Where to get the keys. */
  help?: { label: string; url: string }
}

const S3_KEYS: Fields = {
  accessKey: { label: "Access key ID" },
  secret: { label: "Secret access key" },
}

export const STORAGE_PROVIDERS: StorageProvider[] = [
  {
    id: "rustfs",
    name: "RustFS",
    description: "S3-compatible storage on this server",
    group: "server",
    kind: "rustfs",
    logo: HardDrive,
    fields: {},
  },
  {
    id: "disk",
    name: "This server's disk",
    description: "A folder on this server",
    group: "server",
    kind: "disk",
    logo: FolderOpen,
    fields: {},
  },
  {
    id: "local-s3",
    name: "Your S3 server",
    description: "MinIO, SeaweedFS, Garage or another, on this machine",
    group: "server",
    kind: "s3",
    logo: Server,
    fields: {
      endpoint: {
        label: "Address",
        placeholder: "http://host.docker.internal:9000",
        description:
          "Vendra runs in a container: reach this machine as host.docker.internal.",
      },
      region: {
        label: "Region",
        placeholder: "us-east-1",
        description: "Empty: us-east-1.",
      },
      bucket: {
        label: "Bucket",
        placeholder: "vendra",
        description: "Create it on the server first.",
      },
      ...S3_KEYS,
    },
  },
  {
    id: "aws",
    name: "Amazon S3",
    description: "AWS object storage",
    group: "cloud",
    kind: "s3",
    logo: { light: "/brands/aws-light.svg", dark: "/brands/aws-dark.svg" },
    fields: {
      region: { label: "Region", placeholder: "us-east-1", required: true },
      bucket: { label: "Bucket", placeholder: "my-shop-files" },
      ...S3_KEYS,
    },
    help: {
      label: "Create an access key",
      url: "https://docs.aws.amazon.com/IAM/latest/UserGuide/id_credentials_access-keys.html",
    },
  },
  {
    id: "gcs",
    name: "Google Cloud Storage",
    description: "Through its S3 API",
    group: "cloud",
    kind: "s3",
    logo: { light: "/brands/google-cloud.svg" },
    endpoint: "https://storage.googleapis.com",
    region: "auto",
    fields: {
      bucket: { label: "Bucket", placeholder: "my-shop-files" },
      accessKey: { label: "HMAC access key" },
      secret: { label: "HMAC secret" },
    },
    help: {
      label: "Create an HMAC key",
      url: "https://cloud.google.com/storage/docs/authentication/managing-hmackeys",
    },
  },
  {
    id: "azure",
    name: "Azure Blob Storage",
    description: "Microsoft Azure",
    group: "cloud",
    kind: "azure",
    logo: { light: "/brands/azure.svg" },
    fields: {
      accessKey: { label: "Storage account name", placeholder: "myshopfiles" },
      bucket: {
        label: "Container",
        placeholder: "files",
        description: "Create it in the storage account first.",
      },
      secret: { label: "Account key" },
    },
    help: {
      label: "Find the account key",
      url: "https://learn.microsoft.com/azure/storage/common/storage-account-keys-manage",
    },
  },
  {
    id: "r2",
    name: "Cloudflare R2",
    description: "No fees for downloads",
    group: "cloud",
    kind: "s3",
    logo: { light: "/brands/cloudflare.svg" },
    region: "auto",
    fields: {
      endpoint: {
        label: "S3 API address",
        placeholder: "https://<account-id>.r2.cloudflarestorage.com",
      },
      bucket: { label: "Bucket", placeholder: "my-shop-files" },
      ...S3_KEYS,
    },
    help: {
      label: "Create an R2 API token",
      url: "https://developers.cloudflare.com/r2/api/tokens/",
    },
  },
  {
    id: "b2",
    name: "Backblaze B2",
    description: "Low-cost object storage",
    group: "cloud",
    kind: "s3",
    logo: { light: "/brands/backblaze.svg" },
    endpoint: (region) => `https://s3.${region}.backblazeb2.com`,
    fields: {
      region: { label: "Region", placeholder: "us-west-004", required: true },
      bucket: { label: "Bucket", placeholder: "my-shop-files" },
      accessKey: { label: "Key ID" },
      secret: { label: "Application key" },
    },
    help: {
      label: "Create an application key",
      url: "https://www.backblaze.com/docs/cloud-storage-application-keys",
    },
  },
  {
    id: "spaces",
    name: "DigitalOcean Spaces",
    description: "With a built-in CDN",
    group: "cloud",
    kind: "s3",
    logo: { light: "/brands/digitalocean.svg" },
    endpoint: (region) => `https://${region}.digitaloceanspaces.com`,
    fields: {
      region: { label: "Region", placeholder: "nyc3", required: true },
      bucket: { label: "Space name", placeholder: "my-shop-files" },
      ...S3_KEYS,
    },
    help: {
      label: "Create a Spaces key",
      url: "https://docs.digitalocean.com/products/spaces/how-to/manage-access/",
    },
  },
  {
    id: "wasabi",
    name: "Wasabi",
    description: "Hot cloud storage",
    group: "cloud",
    kind: "s3",
    logo: { light: "/brands/wasabi.svg" },
    endpoint: (region) => `https://s3.${region}.wasabisys.com`,
    fields: {
      region: { label: "Region", placeholder: "us-east-1", required: true },
      bucket: { label: "Bucket", placeholder: "my-shop-files" },
      ...S3_KEYS,
    },
    help: {
      label: "Create an access key",
      url: "https://docs.wasabi.com/docs/creating-a-user-account-and-access-key",
    },
  },
  {
    id: "uploadcare",
    name: "Uploadcare",
    description: "Storage with an image CDN",
    group: "cloud",
    kind: "uploadcare",
    logo: { light: "/brands/uploadcare.svg" },
    fields: {
      accessKey: { label: "Public key" },
      secret: { label: "Secret key" },
      endpoint: {
        label: "CDN address",
        placeholder: "https://ucarecdn.com",
        description:
          "Your project's CDN address, from Uploadcare's dashboard. Empty: https://ucarecdn.com.",
      },
    },
    help: {
      label: "Find the API keys",
      url: "https://app.uploadcare.com/projects/-/api-keys/",
    },
  },
  {
    id: "minio",
    name: "Other S3-compatible",
    description: "MinIO, Ceph, Storj, Hetzner and others",
    group: "cloud",
    kind: "s3",
    logo: Cloud,
    fields: {
      endpoint: { label: "Address", placeholder: "https://s3.example.com" },
      region: {
        label: "Region",
        placeholder: "us-east-1",
        description: "Empty: us-east-1.",
      },
      bucket: { label: "Bucket", placeholder: "my-shop-files" },
      ...S3_KEYS,
    },
  },
]

export const providerById = (id: string) =>
  STORAGE_PROVIDERS.find((p) => p.id === id) ?? STORAGE_PROVIDERS[1]!

/** The provider saved settings came from: their preset, else the first of their kind. */
export const providerOf = (settings: { preset: string; kind: StorageKind }) =>
  STORAGE_PROVIDERS.find((p) => p.id === settings.preset) ??
  STORAGE_PROVIDERS.find((p) => p.kind === settings.kind) ??
  STORAGE_PROVIDERS[1]!

/** What a storage form holds: the provider, and every field it may ask for. */
export type StorageDraft = {
  preset: string
  endpoint: string
  region: string
  bucket: string
  accessKey: string
  secret: string
}

/** An empty form for `preset`. */
export const freshDraft = (preset: string): StorageDraft => ({
  preset,
  endpoint: "",
  region: "",
  bucket: "",
  accessKey: "",
  secret: "",
})

/** The settings a draft means: only the fields its provider asks for, its fixed values, its
 * address. */
export function storageSettings(draft: StorageDraft) {
  const provider = providerById(draft.preset)
  const { fields } = provider
  const region = provider.region ?? (fields.region ? draft.region.trim() : "")
  const endpoint =
    typeof provider.endpoint === "function"
      ? provider.endpoint(region)
      : (provider.endpoint ?? (fields.endpoint ? draft.endpoint.trim() : ""))
  return {
    kind: provider.kind,
    preset: provider.id,
    endpoint,
    region,
    bucket: fields.bucket ? draft.bucket.trim() : "",
    accessKey: fields.accessKey ? draft.accessKey.trim() : "",
    secret: fields.secret ? draft.secret : "",
  }
}
