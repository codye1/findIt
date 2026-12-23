import "server-only";
import { headers } from "next/headers";
import { unstable_rethrow } from "next/navigation";
import { auth } from "@/data/auth";

export async function getServerSession() {
  return auth.api.getSession({ headers: await headers() });
}

/** Для сторінок: якщо сесію не вдалося прочитати, користувач бачить сторінку як гість. */
export async function getOptionalSession() {
  try {
    return await getServerSession();
  } catch (error) {
    unstable_rethrow(error);
    console.error("Failed to read session", error);
    return null;
  }
}
