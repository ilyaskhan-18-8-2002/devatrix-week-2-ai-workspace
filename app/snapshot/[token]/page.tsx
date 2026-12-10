
"use client";

import { useEffect, useState } from "react";
import { createClient } from "../../lib/supabase/client";
import { Code2, Eye, Loader2, AlertCircle } from "lucide-react";

interface Snapshot {
  title: string;
  content: {
    mode: string;
    messages: {
      id: number;
      role: "user" | "assistant";
      content: string;
    }[];
    generatedCode: string;
    previewHtml: string;
    generatedFileName: string;
    activeTab: "code" | "preview";
  };
}

export default function SnapshotPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const [snapshot, setSnapshot] = useState<Snapshot | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState<"preview" | "code">("preview");

  useEffect(() => {
    let cancelled = false;

    async function loadSnapshot() {
      try {
        const { token } = await params;
        const supabase = createClient();

        const { data, error } = await supabase
          .from("snapshots")
          .select("title, content")
          .eq("share_token", token)
          .eq("is_public", true)
          .single();

        if (error) throw error;

        if (!cancelled) {
          setSnapshot(data as Snapshot);
        }
      } catch (err) {
        if (!cancelled) {
          setError(
            err instanceof Error
              ? err.message
              : "Snapshot not found."
          );
        }
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadSnapshot();

    return () => {
      cancelled = true;
    };
  }, [params]);

  if (loading) {
    return (
      <main style={styles.center}>
        <Loader2 className="animate-spin" size={28} />
        <p>Loading shared snapshot...</p>
      </main>
    );
  }

  if (error || !snapshot) {
    return (
      <main style={styles.center}>
        <AlertCircle size={32} color="#ef4444" />
        <h2>Snapshot unavailable</h2>
        <p>{error || "This snapshot does not exist."}</p>
      </main>
    );
  }

  return (
    <main style={styles.page}>
      <header style={styles.header}>
        <div>
          <h1 style={styles.heading}>DevForge AI</h1>
          <p style={styles.subtitle}>Shared read-only snapshot</p>
        </div>
        <span style={styles.badge}>READ ONLY</span>
      </header>

      <section style={styles.content}>
        <h2>{snapshot.title}</h2>
        <p style={styles.subtitle}>{snapshot.content.mode}</p>

        <div style={styles.tabs}>
          <button
            style={tab === "preview" ? styles.activeTab : styles.tab}
            onClick={() => setTab("preview")}
          >
            <Eye size={16} /> Live Preview
          </button>

          <button
            style={tab === "code" ? styles.activeTab : styles.tab}
            onClick={() => setTab("code")}
          >
            <Code2 size={16} /> Code
          </button>
        </div>

        {tab === "preview" ? (
          <iframe
            title="Shared snapshot preview"
            srcDoc={snapshot.content.previewHtml}
            sandbox="allow-forms"
            style={styles.iframe}
          />
        ) : (
          <pre style={styles.code}>
            <code>{snapshot.content.generatedCode}</code>
          </pre>
        )}

        <h3>Conversation</h3>
        {snapshot.content.messages.map((message) => (
          <article key={message.id} style={styles.message}>
            <strong>
              {message.role === "user" ? "You" : "DevForge AI"}
            </strong>
            <p style={{ whiteSpace: "pre-wrap" }}>{message.content}</p>
          </article>
        ))}
      </section>
    </main>
  );
}

const styles: Record<string, React.CSSProperties> = {
  page: {
    minHeight: "100vh",
    background: "#080b14",
    color: "#f8fafc",
    padding: "32px",
    fontFamily: "Arial, sans-serif",
  },
  center: {
    minHeight: "100vh",
    display: "flex",
    flexDirection: "column",
    alignItems: "center",
    justifyContent: "center",
    gap: "12px",
    background: "#080b14",
    color: "#f8fafc",
  },
  header: {
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    borderBottom: "1px solid #263044",
    paddingBottom: "20px",
  },
  heading: { margin: 0, fontSize: "24px" },
  subtitle: { color: "#94a3b8", fontSize: "14px" },
  badge: {
    color: "#38bdf8",
    border: "1px solid #155e75",
    padding: "7px 12px",
    borderRadius: "8px",
    fontSize: "11px",
  },
  content: {
    maxWidth: "1100px",
    margin: "32px auto",
  },
  tabs: {
    display: "flex",
    gap: "10px",
    margin: "20px 0",
  },
  tab: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 16px",
    background: "#151c2c",
    color: "#cbd5e1",
    border: "1px solid #263044",
    borderRadius: "8px",
    cursor: "pointer",
  },
  activeTab: {
    display: "flex",
    alignItems: "center",
    gap: "8px",
    padding: "10px 16px",
    background: "#164e63",
    color: "white",
    border: "1px solid #0891b2",
    borderRadius: "8px",
    cursor: "pointer",
  },
  iframe: {
    width: "100%",
    minHeight: "650px",
    background: "white",
    border: "1px solid #263044",
    borderRadius: "10px",
  },
  code: {
    minHeight: "300px",
    overflow: "auto",
    padding: "20px",
    background: "#111827",
    border: "1px solid #263044",
    borderRadius: "10px",
    color: "#e2e8f0",
    whiteSpace: "pre-wrap",
  },
  message: {
    padding: "16px",
    marginTop: "12px",
    background: "#111827",
    border: "1px solid #263044",
    borderRadius: "10px",
  },
};
