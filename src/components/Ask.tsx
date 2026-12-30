"use client";

import { useRef, useState } from "react";
import type { FormEvent } from "react";
import { CONTACT } from "@/data/content";
import type { SiteContactDTO } from "@/lib/cms";
import { CloudLayer, Icon, Puff, Roll } from "./ui";

const DEFAULT_MSG = "We use your details only to answer your question.";
const TOPICS = ["A product question", "Is this pack genuine?", "Where can I buy AML?", "Something else"];

function QuestionForm() {
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const formRef = useRef<HTMLFormElement>(null);
  const nameRef = useRef<HTMLInputElement>(null);
  const contactRef = useRef<HTMLInputElement>(null);

  const onSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (busy) return;
    const missingName = !nameRef.current?.value.trim();
    if (missingName || !contactRef.current?.value.trim()) {
      setErrorMsg("Add your name and a phone number or email so we can reply.");
      (missingName ? nameRef.current : contactRef.current)?.focus();
      return;
    }
    setBusy(true);
    setErrorMsg(null);
    try {
      const fd = new FormData(formRef.current!);
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(fd.get("name") ?? "").trim(),
          topic: String(fd.get("topic") ?? TOPICS[0]),
          message: String(fd.get("message") ?? "").trim(),
          contact: String(fd.get("contact") ?? "").trim(),
        }),
      });
      if (!res.ok) {
        const data = await res.json().catch(() => ({}));
        setErrorMsg(data.error || "Could not send your question. Please try again.");
      } else {
        setSent(true);
      }
    } catch {
      setErrorMsg("Network error. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <form ref={formRef} className="form reveal" noValidate onSubmit={onSubmit} aria-busy={busy}>
      <div style={{ display: "grid", gap: 14 }} hidden={sent}>
        <h3>Ask us a question</h3>
        <div className="field"><label htmlFor="q-name">Your name</label><input id="q-name" name="name" ref={nameRef} autoComplete="name" placeholder="Your name" required /></div>
        <div className="field"><label htmlFor="q-topic">What is it about?</label>
          <select id="q-topic" name="topic" defaultValue={TOPICS[0]}>{TOPICS.map((t) => <option key={t}>{t}</option>)}</select>
        </div>
        <div className="field"><label htmlFor="q-msg">Your question</label><textarea id="q-msg" name="message" rows={3} placeholder="Tell us what you would like to know" /></div>
        <div className="field"><label htmlFor="q-contact">Phone, WhatsApp or email</label><input id="q-contact" name="contact" ref={contactRef} placeholder="+880 1XXX-XXXXXX or you@example.com" required /></div>
        <button className="btn btn-lime" type="submit" disabled={busy}><Roll>{busy ? "Sending..." : "Send question"}</Roll><span className="arrow"><Icon id="i-arrow" /></span></button>
        <p className="fine" style={errorMsg ? { color: "#B42318" } : undefined}>
          {errorMsg ?? DEFAULT_MSG}
        </p>
      </div>

      <div className="form-done" hidden={!sent}>
        <div className="ok"><Icon id="i-check" size={26} /></div>
        <h3>Question received</h3>
        <p className="fine">Thank you. Your question has been sent to the AML Consumer Care team and we will reply during office hours.</p>
        <button className="btn btn-line" type="button" onClick={() => { setSent(false); formRef.current?.reset(); }}>Send another question</button>
      </div>
    </form>
  );
}

/** The contact block: on the landing page as a section (h2), and at the top of /contact as the page heading (h1). */
export function Ask({ asPageHeading = false, contact = CONTACT }: { asPageHeading?: boolean; contact?: SiteContactDTO }) {
  const Heading = asPageHeading ? "h1" : "h2";
  return (
    <section className="block" id="contact">
      <div className="wrap sky cta">
        <div className="clouds" aria-hidden="true">
          <CloudLayer id="cf3" seed={27} style={{ height: "40%", opacity: 0.85 }} matrix="3.6 0 0 0 -1.6" />
          <Puff css="width:560px;height:200px;left:-200px;bottom:-120px" />
        </div>
        <div className="copy reveal">
          <Heading className="h2">Got a question about AML?</Heading>
          <p>Contact our team for product information, availability, consumer enquiries and retail or distribution opportunities.</p>
          <div className="direct">
            <span className="pill"><i><Icon id="i-phone" size={14} /></i>{contact.phone}</span>
            <span className="pill"><i><Icon id="i-mail" size={14} /></i>{contact.email}</span>
          </div>
        </div>
        <QuestionForm />
      </div>
    </section>
  );
}
