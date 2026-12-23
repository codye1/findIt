import { toNextJsHandler } from "better-auth/next-js";
import { auth } from "@/data/auth";

export const { GET, POST } = toNextJsHandler(auth);
