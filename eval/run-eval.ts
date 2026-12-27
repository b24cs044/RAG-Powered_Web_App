import { retrieveChunks } from "../lib/retrieval";
import { getSupabase } from "../lib/supabase";
import questions from "./questions.json";

async function main() {
  let hits = 0;
  for (const q of questions) {
    const { data } = await getSupabase().from("documents").select("owner_id").eq("id", q.documentId).single();
    const found = await retrieveChunks({ searchText: q.question, visitorId: data!.owner_id, documentId: q.documentId });
    const hit = found.some((c) => c.page_number === q.page);
    hits += Number(hit);
    console.log(hit ? "HIT " : "MISS", q.question);
  }
  console.log(`Page retrieved for ${hits}/${questions.length}`);
}
main();
