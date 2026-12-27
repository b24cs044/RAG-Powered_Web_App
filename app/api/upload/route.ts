import { fail, requireUser } from "@/lib/auth";
import { config } from "@/lib/config";
import { AppError } from "@/lib/errors";
import { ingestDocument } from "@/lib/ingest";
import { getSupabase } from "@/lib/supabase";

export const maxDuration = 60;

export async function POST(req: Request) {
  try {
    const userId = await requireUser(req);
    const file = (await req.formData()).get("file");
    if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".pdf"))
      throw new AppError("Choose a PDF file.");
    if (file.size > config.maxUploadBytes) throw new AppError("The limit is 4 MB.", 413);

    const { count } = await getSupabase().from("documents")
      .select("id", { count: "exact", head: true }).eq("owner_id", userId);
    if ((count ?? 0) >= config.maxUploadsPerVisitor)
      throw new AppError("Upload limit reached. Delete a document first.", 409);

    const buffer = Buffer.from(await file.arrayBuffer());
    // Copy first: PDF parsing can detach the original bytes.
    const original = Buffer.from(buffer);
    const result = await ingestDocument({ filename: file.name, buffer, ownerId: userId });
    const { error } = await getSupabase().storage.from("notes")
      .upload(`${result.documentId}.pdf`, original, { contentType: "application/pdf" });
    if (error) {
      await getSupabase().from("documents").delete().eq("id", result.documentId);
      throw error;
    }
    return Response.json(result);
  } catch (error) {
    return fail(error, "upload");
  }
}
