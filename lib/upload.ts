import { S3Client, PutObjectCommand } from "@aws-sdk/client-s3";
import { ensure } from "./access";
import sharp from "sharp";
export async function upload(file: File) {
  const {
    R2_ACCOUNT_ID,
    R2_ACCESS_KEY_ID,
    R2_SECRET_ACCESS_KEY,
    R2_BUCKET,
    R2_PUBLIC_URL,
  } = process.env;
  ensure(
    R2_ACCOUNT_ID &&
      R2_ACCESS_KEY_ID &&
      R2_SECRET_ACCESS_KEY &&
      R2_BUCKET &&
      R2_PUBLIC_URL,
    "Configure R2 or paste HTTPS image URLs.",
  );
  ensure(
    ["image/jpeg", "image/webp", "image/png"].includes(file.type),
    "Use PNG, JPEG or WebP.",
  );
  const client = new S3Client({
    region: "auto",
    endpoint: "https://" + R2_ACCOUNT_ID + ".r2.cloudflarestorage.com",
    credentials: {
      accessKeyId: R2_ACCESS_KEY_ID,
      secretAccessKey: R2_SECRET_ACCESS_KEY,
    },
  });
  const Key = "products/" + crypto.randomUUID() + ".webp";
  const Body = await sharp(await file.arrayBuffer(), {
    limitInputPixels: 40000000,
  })
    .rotate()
    .resize({ width: 1600, withoutEnlargement: true })
    .webp({ quality: 90 })
    .toBuffer();
  await client.send(
    new PutObjectCommand({
      Bucket: R2_BUCKET,
      Key,
      Body,
      ContentType: "image/webp",
    }),
  );
  return R2_PUBLIC_URL + "/" + Key;
}
