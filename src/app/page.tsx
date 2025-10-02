"use client";
/**
 * page.tsx (Next.js App Router)
 * ─────────────────────────────────────────────────────────────────────────────
 * WHAT THIS PAGE DOES:
 * - Renders a tiny UI: one input + one button + a result box.
 * - When you click "Send to Server", it calls our NestJS API endpoint
 *   POST http://localhost:3000/ping with a JSON body { message: "..." }.
 * - The server writes that message to the SQLite DB and returns the most recent
 *   row. We display that result below the button.
 *
 * WHY THIS PAGE EXISTS:
 * - To prove your local setup works end-to-end:
 *     Next.js (client) → NestJS (server) → SQLite (DB) → back to client
 * - Once this works, adding real features (auth, tasks, PWA) is much easier.
 *
 * KEY CONCEPTS:
 * - "use client": This is a Client Component (it can use useState/useEffect).
 * - fetch(): We call the API from the browser. In dev, the server is on :3000
 *   and the client is on :3001 (different ports), so we enabled CORS in Nest.
 */

import { useState } from "react";

// For Phase 1, we hardcode the API URL.
// In Phase 2, we'll move this to NEXT_PUBLIC_API_URL for flexibility.
const API = "http://localhost:3000";

type PingResponse = {
  ok: boolean;
  saved: string;
  latest: {
    id: number;
    message: string;
    createdAt: string; // ISO string
  } | null;
};

export default function HomePage() {
  // input text the user types
  const [text, setText] = useState("hello world");
  // the JSON we get back from the server
  const [result, setResult] = useState<PingResponse | null>(null);
  // helpful for showing loading state (optional)
  const [loading, setLoading] = useState(false);
  // if something goes wrong, we show an error message
  const [error, setError] = useState<string | null>(null);

  // Called when user clicks the button.
  // Sends a POST request to our Nest /ping route.
  async function sendToServer() {
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const res = await fetch(`${API}/ping`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        // body must be a JSON string; server expects { message: string }
        body: JSON.stringify({ message: text }),
      });

      // If server replies with an HTTP error (like 500), res.ok will be false.
      if (!res.ok) {
        const err = await res.text();
        throw new Error(`Server error: ${res.status} ${err}`);
      }

      // Parse the JSON body to a JS object
      const data: PingResponse = await res.json();
      setResult(data);
    } catch (e: any) {
      setError(e.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main
      style={{
        maxWidth: 560,
        margin: "2rem auto",
        padding: 16,
        lineHeight: 1.5,
      }}
    >
      <h1>ListBuddy — Phase 1</h1>

      <p>
        This page lets you test your local setup. Type a message and click the
        button. The message will be sent to the NestJS server, saved to SQLite,
        and the latest row will be returned and shown below.
      </p>

      {/* Input that binds to "text" state above */}
      <input
        value={text}
        onChange={(e) => setText(e.target.value)}
        placeholder="Type anything…"
        style={{ width: "100%", padding: 10, margin: "12px 0" }}
      />

      {/* Button that triggers the API call */}
      <button
        onClick={sendToServer}
        disabled={loading}
        style={{
          padding: "8px 12px",
          cursor: loading ? "not-allowed" : "pointer",
        }}
      >
        {loading ? "Sending…" : "Send to Server"}
      </button>

      {/* If an error happened, show it */}
      {error && (
        <p style={{ color: "crimson", marginTop: 12 }}>Error: {error}</p>
      )}

      {/* If we have a result from the server, show it prettily */}
      {result && (
        <pre
          style={{
            marginTop: 16,
            padding: 12,
            border: "1px solid #eee",
            background: "#fafafa",
            borderRadius: 8,
            whiteSpace: "pre-wrap",
          }}
        >
          {JSON.stringify(result, null, 2)}
        </pre>
      )}

      <hr style={{ margin: "24px 0" }} />

      <p style={{ fontSize: 13, opacity: 0.8 }}>
        Next steps: we’ll add <strong>Auth</strong> and <strong>Tasks</strong>,
        then make this a proper
        <strong> PWA</strong> with offline support. But first, make sure this
        page can talk to your server.
      </p>
    </main>
  );
}
