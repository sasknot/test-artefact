"use client";

import { trpc } from "./providers";

export default function Home() {
  const greeting = trpc.hello.useQuery({ name: "Next.js 15" });

  return (
    <main className="console">
      <header className="topbar">
        <a className="wordmark" href="#home" aria-label="Monorepo home">
          <span className="mark" aria-hidden="true">T</span>
          <span>typed stack</span>
        </a>
        <span className="version">MONOREPO / V1</span>
      </header>

      <section className="intro" id="home">
        <p className="eyebrow">A small, connected system</p>
        <h1>One contract.<br />Two runtimes.</h1>
        <p className="lede">Next.js on the surface, tRPC underneath. The types travel all the way from API to interface.</p>
      </section>

      <section className="status" aria-labelledby="status-title">
        <div className="status-heading">
          <div>
            <p className="eyebrow">Live connection</p>
            <h2 id="status-title">API handshake</h2>
          </div>
          <span className={`connection ${greeting.isSuccess ? "connected" : greeting.isError ? "failed" : "pending"}`}>
            <span className="connection-dot" />
            {greeting.isSuccess ? "Connected" : greeting.isError ? "Offline" : "Connecting"}
          </span>
        </div>
        <div className="response" aria-live="polite">
          <span className="response-label">tRPC / hello</span>
          <p>{greeting.data?.message ?? (greeting.isError ? "Start the API workspace to receive a response." : "Waiting for the API response…")}</p>
        </div>
        <div className="status-meta">
          <span>API origin</span>
          <code>{process.env.NEXT_PUBLIC_API_URL ?? "http://localhost:4000"}</code>
        </div>
      </section>

      <footer className="footer">
        <span>WEB <strong>NEXT.JS 15</strong></span>
        <span>API <strong>TRPC 11</strong></span>
        <span>SHARED <strong>END-TO-END TYPES</strong></span>
      </footer>
    </main>
  );
}
