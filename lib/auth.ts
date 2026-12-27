import { AppError, describeError } from "./errors";
import { getSupabase } from "./supabase";

export async function requireUser(req: Request) {
  const token = req.headers.get("authorization")?.replace("Bearer ", "");
  const { data } = await getSupabase().auth.getUser(token ?? "");
  if (!data.user) throw new AppError("Please sign in.", 401);
  return data.user.id;
}

export async function ownedDocument(id: unknown, userId: string) {
  const { data } = await getSupabase().from("documents").select("id")
    .eq("id", String(id)).eq("owner_id", userId).maybeSingle();
  if (!data) throw new AppError("Document not found.", 404);
  return data.id as string;
}

export function fail(error: unknown, context: string) {
  const { status, message } = describeError(error, context);
  return Response.json({ error: message }, { status });
}
