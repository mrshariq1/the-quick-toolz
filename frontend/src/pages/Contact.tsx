import React, { useState } from "react";
import { post } from "../lib/api";
import { ErrorText } from "../components/ui";

export default function Contact() {
  const [f, setF] = useState({ name: "", email: "", message: "" });
  const [state, setState] = useState<"idle" | "sending" | "sent">("idle");
  const [err, setErr] = useState("");

  const set = (k: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });

  async function send(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    setErr("");
    try {
      await post("/contact", f);
      setState("sent");
      setF({ name: "", email: "", message: "" });
    } catch (x: any) {
      setErr(x.message || "Failed to send message. Please try again.");
      setState("idle");
    }
  }

  return (
    <div className="mx-auto max-w-xl px-4 sm:px-6 pt-10 sm:pt-14">
      <div className="mb-8">
        <h1 className="text-3xl sm:text-5xl font-light text-stone-100 tracking-tight">
          Contact & Feedback
        </h1>
        <p className="mt-2 text-xs sm:text-sm text-haze leading-relaxed">
          Bug reports, suggestions for new everyday tools, or partnership inquiries are all warmly welcomed.
        </p>
      </div>

      {state === "sent" ? (
        <div className="glass p-6 sm:p-8 space-y-3 !rounded-2xl border-emerald-500/30 bg-emerald-500/5 text-center" role="status">
          <div className="text-4xl mb-2">✉️</div>
          <h2 className="text-xl font-medium text-stone-100">Message Received!</h2>
          <p className="text-xs sm:text-sm text-haze max-w-md mx-auto">
            Thank you for reaching out. We review every suggestion and will reply to your email as soon as possible.
          </p>
          <button
            type="button"
            className="btn2 mt-4 text-xs"
            onClick={() => setState("idle")}
          >
            Send another message
          </button>
        </div>
      ) : (
        <form onSubmit={send} className="glass space-y-4 p-5 sm:p-7 !rounded-2xl border-white/10 shadow-2xl">
          <div>
            <label className="label" htmlFor="n">Your Name</label>
            <input
              id="n"
              className="field text-sm"
              required
              placeholder="Alex Smith"
              value={f.name}
              onChange={set("name")}
            />
          </div>

          <div>
            <label className="label" htmlFor="e">Email Address</label>
            <input
              id="e"
              type="email"
              className="field text-sm"
              required
              placeholder="alex@example.com"
              value={f.email}
              onChange={set("email")}
            />
          </div>

          <div>
            <label className="label" htmlFor="m">Message or Tool Request</label>
            <textarea
              id="m"
              className="field h-36 text-sm leading-relaxed"
              required
              minLength={10}
              placeholder="Describe the tool you'd like to see or your feedback..."
              value={f.message}
              onChange={set("message")}
            />
          </div>

          <button className="btn w-full text-sm font-semibold" disabled={state === "sending"}>
            {state === "sending" ? "Sending your message…" : "Send Message"}
          </button>

          <ErrorText>{err}</ErrorText>
        </form>
      )}
    </div>
  );
}
