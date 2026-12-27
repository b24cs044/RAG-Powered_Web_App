# NoteCite

NoteCite is a RAG-powered web app for studying from your own PDF notes. Upload a document, ask questions and get streamed answers with links to the source pages.

## Features

**Study tools**
- Upload PDFs by clicking or dragging and dropping
- Ask questions and get answers grounded in the selected document
- Page citations that open the PDF at the source page
- Document summaries
- Five-question multiple-choice quizzes with instant feedback
- Saved chat history for each document

**Interface**
- Collapsible sidebar with New chat, document search and delete
- Chat, Summary and Quiz tabs
- Formatted Markdown answers, including lists, tables and code
- Light and dark themes
- Responsive layout for desktop and mobile
- Subtle animations that respect reduced-motion settings

**Security and reliability**
- Email and password sign-in
- Documents are private to each user
- API secret keys stay on the server
- Fallback Gemini models for answers, summaries and quizzes

## Tech stack
Next.js, React, TypeScript, Supabase (Auth, Postgres, pgvector, Storage), Gemini API and unpdf.

## How it works
1. Text is extracted from the PDF page by page and split into chunks.
2. Each chunk is converted into an embedding and stored in pgvector.
3. For each question, the most relevant chunks are retrieved.
4. Gemini answers using those chunks, and their page numbers are shown as citations.

Summaries and quizzes use the whole document.

## Project structure
| Path | Purpose |
|---|---|
| `app/` | Pages, layout and styles |
| `app/api/` | Upload, documents, chat and study routes |
| `components/` | Sign-in, workspace, sidebar, theme button and Markdown |
| `lib/` | Extraction, chunking, embeddings, retrieval and auth |
| `supabase/schema.sql` | Tables, permissions, search function and storage bucket |
| `eval/` | Retrieval accuracy test |

## Getting started
1. Install Node.js (20.9 or later) and run `npm install`.
2. Create a Supabase project and run `supabase/schema.sql` in the SQL Editor.
3. Copy `.env.example` to `.env.local` and fill it in:

```text
GEMINI_API_KEY=
GEMINI_MODEL=gemini-3.8-flash
GEMINI_FALLBACK_MODELS=gemini-3.5-flash,gemini-3.5-flash-lite,gemini-3.1-flash-lite
SUPABASE_URL=
SUPABASE_SECRET_KEY=
NEXT_PUBLIC_SUPABASE_URL=
NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=
```

4. Run `npm run dev` and open http://localhost:3000.

## Deployment
Import the GitHub repository into Vercel, add the same environment variables and deploy. Then set the Vercel address as the Site URL in Supabase Authentication.

## Evaluation
Add document IDs, questions and correct page numbers to `eval/questions.json`, then run `npm run eval`. It reports how often the correct page is retrieved.

## Limitations
- PDFs are limited to 4 MB, 40 pages and 150 chunks
- Each user can store up to 3 documents
- Scanned PDFs are not supported
- There is no per-user rate limit