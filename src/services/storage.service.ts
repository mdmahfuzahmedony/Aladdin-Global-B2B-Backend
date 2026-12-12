import fs from "fs/promises";
import path from "path";

const UPLOAD_ROOT = path.resolve(process.cwd(), "uploads");
const DEFAULT_FOLDER =
  (process.env.LOCAL_MEDIA_FOLDER || "products")
    .replace(/^\/+|\/+$/g, "") || "products";

const BASE_URL = (
  process.env.PUBLIC_API_URL ||
  process.env.NEXT_PUBLIC_API_URL ||
  "https://api.aladdinglobalb2b.com"
).replace(/\/+$/, "");

function normalizeRelativePath(inputPath: string): string {
  const cleaned = inputPath
    .replace(/^\/+/, "")
    .replace(/^uploads\//i, "")
    .replace(/\.\./g, "");

  return cleaned.includes("/")
    ? cleaned
    : `${DEFAULT_FOLDER}/${cleaned}`;
}

export const uploadToStorage = async (
  buffer: Buffer,
  filePath: string,
  _contentType?: string
) => {
  const relativePath = normalizeRelativePath(filePath);
  const fullPath = path.resolve(UPLOAD_ROOT, relativePath);

  if (!fullPath.startsWith(UPLOAD_ROOT)) {
    throw new Error("Invalid upload path");
  }

  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);

  const normalizedUrlPath = relativePath.split(path.sep).join("/");

  return {
    url: `${BASE_URL}/uploads/${normalizedUrlPath}`,
    path: normalizedUrlPath,
  };
};

export const deleteFromStorage = async (filePath: string) => {
  const relativePath = normalizeRelativePath(filePath);
  const fullPath = path.resolve(UPLOAD_ROOT, relativePath);

  if (!fullPath.startsWith(UPLOAD_ROOT)) {
    throw new Error("Invalid delete path");
  }

  try {
    await fs.unlink(fullPath);
  } catch (err: any) {
    if (err?.code === "ENOENT") {
      return true;
    }
    throw err;
  }

  return true;
};