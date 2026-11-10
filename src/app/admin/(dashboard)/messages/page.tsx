import { createClient } from "@/lib/supabase/server";
import { markMessageRead, deleteMessage } from "./actions";
import { ActionButton } from "@/components/admin/action-button";

interface ContactMessage {
  id: string;
  name: string;
  email: string;
  phone?: string | null;
  reason?: string | null;
  message: string;
  read: boolean;
  created_at: string;
}

const REASON_LABELS: Record<string, string> = {
  "full-time": "Full time role",
  freelance: "Freelance project",
  collaboration: "Collaboration",
  mentoring: "Mentoring or teaching",
  other: "Something else",
};

export default async function AdminMessagesPage() {
  const supabase = await createClient();
  const { data: messages, error } = await supabase
    .from("contact_messages")
    .select("*")
    .order("created_at", { ascending: false });

  return (
    <main
      id="main-content"
      tabIndex={-1}
      className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-12 focus:outline-none"
    >
      <h1 className="mb-8 text-2xl font-semibold">Messages</h1>

      {error && <p className="text-sm text-red-600">{error.message}</p>}

      {!error && (messages as ContactMessage[] | null)?.length === 0 && (
        <p className="text-sm text-ink/60">No messages yet.</p>
      )}

      <ul className="flex flex-col gap-3">
        {(messages as ContactMessage[] | null)?.map((msg) => (
          <li
            key={msg.id}
            className={`rounded-md border p-4 ${
              msg.read ? "border-ink/10" : "border-accent/60 bg-panel"
            }`}
          >
            <div className="mb-2 flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-4">
              <div className="min-w-0">
                <p className="font-medium">
                  {msg.name}
                  {!msg.read && (
                    <span className="ml-2 rounded-full bg-accent/10 px-2 py-0.5 text-xs font-medium text-accent">
                      New
                    </span>
                  )}
                </p>
                <div className="flex flex-wrap items-center gap-x-3 text-sm text-ink/60">
                  <a
                    href={`mailto:${msg.email}`}
                    className="break-all underline"
                  >
                    {msg.email}
                  </a>
                  {msg.phone && (
                    <a href={`tel:${msg.phone}`} className="underline">
                      {msg.phone}
                    </a>
                  )}
                  {msg.reason && (
                    <span className="rounded bg-ink/5 px-1.5 py-0.5 text-xs text-ink/80 dark:bg-ink/10">
                      {REASON_LABELS[msg.reason] ?? msg.reason}
                    </span>
                  )}
                </div>
              </div>
              <p className="whitespace-nowrap text-xs text-ink/40">
                {new Date(msg.created_at).toLocaleString()}
              </p>
            </div>
            <p className="whitespace-pre-wrap text-sm text-ink/80">
              {msg.message}
            </p>
            <div className="mt-3 flex gap-3">
              <ActionButton
                action={async () => {
                  "use server";
                  return markMessageRead(msg.id, !msg.read);
                }}
                className="text-sm text-ink/60 underline"
              >
                Mark as {msg.read ? "unread" : "read"}
              </ActionButton>
              <ActionButton
                action={async () => {
                  "use server";
                  return deleteMessage(msg.id);
                }}
                confirm={`Delete the message from ${msg.name}? This cannot be undone.`}
                pendingLabel="Deleting…"
                className="text-sm text-red-600 underline"
              >
                Delete
              </ActionButton>
            </div>
          </li>
        ))}
      </ul>
    </main>
  );
}
