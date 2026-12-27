create extension if not exists vector with schema extensions;
create table documents(
 id uuid primary key default gen_random_uuid(), name text not null, file_type text not null,
 total_pages int not null, owner_id uuid references auth.users on delete cascade, created_at timestamptz default now());
create table document_chunks(
 id bigint generated always as identity primary key,
 document_id uuid not null references documents on delete cascade,
 content text not null, page_number int not null, chunk_index int not null,
 embedding extensions.vector(768) not null);
create table messages(
 id bigint generated always as identity primary key,
 document_id uuid not null references documents on delete cascade,
 role text not null, content text not null, sources jsonb);
-- RLS on, no policies: only the server (secret key) can read or write.
alter table documents enable row level security;
alter table document_chunks enable row level security;
alter table messages enable row level security;
create function match_documents(query_embedding extensions.vector(768), match_count int,
 filter_document_id uuid, visitor_id uuid)
returns table(id bigint, document_id uuid, content text, page_number int, chunk_index int,
 similarity float, document_name text)
language sql stable set search_path = public, extensions as $$
 select c.id, c.document_id, c.content, c.page_number, c.chunk_index,
  1 - (c.embedding <=> query_embedding), d.name
 from document_chunks c join documents d on d.id = c.document_id
 where d.owner_id = visitor_id and (filter_document_id is null or d.id = filter_document_id)
 order by c.embedding <=> query_embedding limit match_count $$;
insert into storage.buckets(id, name, public) values ('notes','notes',false);
