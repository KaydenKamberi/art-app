"use server";
import { cookies } from "next/headers";
import { revalidatePath } from "next/cache";
import { MODE_COOKIE, parseMode } from "@/lib/mode";

export async function setMode(formData: FormData) {
  const mode = parseMode(String(formData.get("mode") ?? ""));
  const store = await cookies();
  store.set(MODE_COOKIE, mode, { path: "/", maxAge: 60 * 60 * 24 * 365 * 5, sameSite: "lax" });
  revalidatePath("/", "layout");
}
