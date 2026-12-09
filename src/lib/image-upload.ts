import "server-only";
import { randomUUID } from "node:crypto";
import { createHash, createHmac } from "node:crypto";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const maximumImageBytes = 5 * 1024 * 1024;
const allowedTypes = new Map([
  ["image/jpeg", { extension: "jpg", signature: (b: Buffer) => b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff }],
  ["image/png", { extension: "png", signature: (b: Buffer) => b.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10])) }],
  ["image/webp", { extension: "webp", signature: (b: Buffer) => b.toString("ascii", 0, 4) === "RIFF" && b.toString("ascii", 8, 12) === "WEBP" }],
]);

export class ImageUploadError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = "ImageUploadError";
  }
}

function hash(value: string | Buffer) {
  return createHash("sha256").update(value).digest("hex");
}

function hmac(key: string | Buffer, value: string) {
  return createHmac("sha256", key).update(value).digest();
}

async function saveToObjectStorage(filename: string, buffer: Buffer, contentType: string) {
  const endpointValue = process.env.S3_ENDPOINT;
  const bucket = process.env.S3_BUCKET;
  const region = process.env.S3_REGION;
  const accessKey = process.env.S3_ACCESS_KEY_ID;
  const secretKey = process.env.S3_SECRET_ACCESS_KEY;
  const publicBase = process.env.S3_PUBLIC_BASE_URL;
  if (!endpointValue || !bucket || !region || !accessKey || !secretKey || !publicBase) {
    throw new ImageUploadError("Configure all S3_* variables to enable production image uploads.", 503);
  }

  let endpoint: URL;
  try {
    endpoint = new URL(endpointValue);
  } catch {
    throw new ImageUploadError("S3_ENDPOINT must be a valid URL.", 503);
  }
  if (endpoint.search || endpoint.hash || endpoint.username || endpoint.password) {
    throw new ImageUploadError("S3_ENDPOINT must not contain credentials, a query string, or a fragment.", 503);
  }
  if (process.env.NODE_ENV === "production" && endpoint.protocol !== "https:") {
    throw new ImageUploadError("S3_ENDPOINT must use HTTPS in production.", 503);
  }
  let publicUrl: URL;
  try {
    publicUrl = new URL(publicBase);
  } catch {
    throw new ImageUploadError("S3_PUBLIC_BASE_URL must be a valid URL.", 503);
  }
  if (
    !["http:", "https:"].includes(publicUrl.protocol) ||
    publicUrl.search ||
    publicUrl.hash ||
    publicUrl.username ||
    publicUrl.password ||
    (process.env.NODE_ENV === "production" && publicUrl.protocol !== "https:")
  ) {
    throw new ImageUploadError("S3_PUBLIC_BASE_URL must use HTTPS in production.", 503);
  }

  const key = `trb/${filename}`;
  const encodePath = (part: string) => encodeURIComponent(part).replace(/[!'()*]/g, (character) =>
    `%${character.charCodeAt(0).toString(16).toUpperCase()}`,
  );
  const basePath = endpoint.pathname.replace(/\/+$/, "");
  const objectPath = `${basePath}/${encodePath(bucket)}/${key.split("/").map(encodePath).join("/")}`;
  const target = new URL(endpoint);
  target.pathname = objectPath;

  const now = new Date();
  const date = now.toISOString().replace(/[:-]|\.\d{3}/g, "");
  const dateScope = date.slice(0, 8);
  const payloadHash = hash(buffer);
  const canonicalHeaders =
    `content-type:${contentType}\n` +
    `host:${target.host}\n` +
    `x-amz-content-sha256:${payloadHash}\n` +
    `x-amz-date:${date}\n`;
  const signedHeaders = "content-type;host;x-amz-content-sha256;x-amz-date";
  const canonicalRequest = [
    "PUT",
    target.pathname,
    "",
    canonicalHeaders,
    signedHeaders,
    payloadHash,
  ].join("\n");
  const scope = `${dateScope}/${region}/s3/aws4_request`;
  const stringToSign = [
    "AWS4-HMAC-SHA256",
    date,
    scope,
    hash(canonicalRequest),
  ].join("\n");
  const dateKey = hmac(`AWS4${secretKey}`, dateScope);
  const regionKey = hmac(dateKey, region);
  const serviceKey = hmac(regionKey, "s3");
  const signingKey = hmac(serviceKey, "aws4_request");
  const signature = createHmac("sha256", signingKey).update(stringToSign).digest("hex");

  let response: Response;
  try {
    response = await fetch(target, {
      method: "PUT",
      redirect: "error",
      headers: {
        "Content-Type": contentType,
        "x-amz-content-sha256": payloadHash,
        "x-amz-date": date,
        Authorization: `AWS4-HMAC-SHA256 Credential=${accessKey}/${scope}, SignedHeaders=${signedHeaders}, Signature=${signature}`,
      },
      body: new Uint8Array(buffer),
    });
  } catch {
    throw new ImageUploadError("Image storage could not be reached.", 503);
  }
  if (!response.ok) throw new ImageUploadError("Image storage rejected the upload.", 503);

  return `${publicBase.replace(/\/+$/, "")}/${key.split("/").map(encodePath).join("/")}`;
}

export async function saveUploadedImage(file: File) {
  if (file.size === 0 || file.size > maximumImageBytes) {
    throw new ImageUploadError("Image must be between 1 byte and 5 MB.", 400);
  }

  const type = allowedTypes.get(file.type);
  if (!type) throw new ImageUploadError("Only JPEG, PNG, and WebP images are accepted.", 400);

  const buffer = Buffer.from(await file.arrayBuffer());
  if (!type.signature(buffer)) throw new ImageUploadError("The uploaded file contents do not match its image type.", 400);

  const filename = `${randomUUID()}.${type.extension}`;
  if (process.env.S3_ENDPOINT) return saveToObjectStorage(filename, buffer, file.type);
  if (process.env.NODE_ENV === "production") {
    throw new ImageUploadError("Configure S3-compatible object storage to upload production images.", 503);
  }

  const uploadDirectory = path.join(process.cwd(), "public", "uploads");
  try {
    await mkdir(uploadDirectory, { recursive: true });
    await writeFile(path.join(uploadDirectory, filename), buffer, { flag: "wx" });
  } catch {
    throw new ImageUploadError("The local image could not be saved.", 503);
  }
  return `/uploads/${filename}`;
}
