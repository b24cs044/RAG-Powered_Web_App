import { fail, ownedDocument, requireUser } from "@/lib/auth";
import { getSupabase } from "@/lib/supabase";

// ?id= returns that document's PDF link and chat history; no id lists documents.
export async function GET(req: Request) {
  try {
    const userId = await requireUser(req);
    const id = new URL(req.url).searchParams.get("id");
    const db = getSupabase();
    if (!id) {
      const { data, error } = await db.from("documents").select("id,name")
        .eq("owner_id", userId).order("created_at", { ascending: false });
      if (error) throw error;
      return Response.json({ documents: data });
    }
    await ownedDocument(id, userId);
    const file = await db.storage.from("notes").createSignedUrl(`${id}.pdf`, 3600);
    const { data } = await db.from("messages").select("role,content,sources")
      .eq("document_id", id).order("id");
    return Response.json({ url: file.data?.signedUrl, messages: data ?? [] });
  } catch (error) {
    return fail(error, "documents");
  }
}

export async function DELETE(req: Request) {
  try {
    const userId = await requireUser(req);
    const id = await ownedDocument(new URL(req.url).searchParams.get("id"), userId);
    await getSupabase().storage.from("notes").remove([`${id}.pdf`]);
    await getSupabase().from("documents").delete().eq("id", id);
    return Response.json({ ok: true });
  } catch (error) {
    return fail(error, "delete");
  }
}
