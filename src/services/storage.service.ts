import fs from "fs/promises";
import path from "path";

const UPLOAD_ROOT = process.env.LOCAL_UPLOAD_ROOT
  ? path.resolve(process.env.LOCAL_UPLOAD_ROOT)
  : path.resolve("/var/www/api/uploads");

const DEFAULT_FOLDER =
  (process.env.LOCAL_MEDIA_FOLDER || "products")
    .replace(/^\/+|\/+$/g, "") || "products";

function getBaseUrl(): string {
  return (
    process.env.PUBLIC_API_URL ||
    process.env.API_BASE_URL ||
    process.env.NEXT_PUBLIC_API_URL ||
    "https://api.aladdinglobalb2b.com"
  ).replace(/\/+$/, "");
}

function resolveUploadPath(inputPath: string) {
  const cleanedPath = inputPath
    .trim()
    .replace(/\\/g, "/")
    .replace(/^\/+/, "")
    .replace(/^uploads\//i, "");
  const segments = cleanedPath.split("/");

  if (
    !cleanedPath ||
    segments.some((segment) => !segment || segment === "." || segment === "..")
  ) {
    throw new Error("Invalid upload path");
  }

  const relativePath =
    segments.length > 1
      ? segments.join(path.sep)
      : path.join(DEFAULT_FOLDER, segments[0]);
  const fullPath = path.resolve(UPLOAD_ROOT, relativePath);
  const relativeToRoot = path.relative(UPLOAD_ROOT, fullPath);

  if (
    !relativeToRoot ||
    relativeToRoot === ".." ||
    relativeToRoot.startsWith(`..${path.sep}`) ||
    path.isAbsolute(relativeToRoot)
  ) {
    throw new Error("Invalid upload path");
  }

  return {
    fullPath,
    relativePath: relativeToRoot.split(path.sep).join("/"),
  };
}

export const uploadToStorage = async (
  buffer: Buffer,
  filePath: string,
  _contentType?: string
) => {
  const { fullPath, relativePath } = resolveUploadPath(filePath);
  const baseUrl = getBaseUrl();

  await fs.mkdir(path.dirname(fullPath), { recursive: true });
  await fs.writeFile(fullPath, buffer);

  return {
    url: `${baseUrl}/uploads/${relativePath
      .split("/")
      .map(encodeURIComponent)
      .join("/")}`,
    path: relativePath,
  };
};

export const deleteFromStorage = async (filePath: string) => {
  const { fullPath } = resolveUploadPath(filePath);
  await fs.rm(fullPath, { force: true });

  return true;
};