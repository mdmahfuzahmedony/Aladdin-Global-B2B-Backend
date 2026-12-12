import {
  randomBytes,
  scrypt as scryptCallback,
  timingSafeEqual,
} from "crypto";

function deriveKey(password: string, salt: string) {
  return new Promise<Buffer>((resolve, reject) => {
    scryptCallback(password, salt, 64, (error, derivedKey) => {
      if (error) {
        reject(error);
        return;
      }

      resolve(derivedKey as Buffer);
    });
  });
}

export async function hashPassword(password: string) {
  const salt = randomBytes(16).toString("hex");
  const derivedKey = await deriveKey(password, salt);

  return `scrypt$${salt}$${derivedKey.toString("hex")}`;
}

export async function verifyPassword(password: string, encodedHash: string) {
  const [algorithm, salt, storedHash] = encodedHash.split("$");

  if (
    algorithm !== "scrypt" ||
    !salt ||
    !storedHash ||
    !/^[0-9a-f]+$/i.test(storedHash)
  ) {
    return false;
  }

  const expected = Buffer.from(storedHash, "hex");
  const actual = await deriveKey(password, salt);

  return (
    expected.length === actual.length &&
    timingSafeEqual(expected, actual)
  );
}
