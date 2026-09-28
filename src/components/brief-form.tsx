"use client";

import Link from "next/link";
import { useRef, useState, type FormEvent } from "react";
import { Arrow } from "./icons";
import { useLanguage } from "./language-provider";
import "@/app/commercial.css";

type Enquiry = { name: string; company: string; phone: string; email: string; need: string; message: string };
// The service pages link here with their type (?type=…), so the matching choice starts selected.
const needs = [
  { value: "Film production", nb: "Reklamefilm", en: "Commercial" },
  { value: "Ongoing content", nb: "Sosiale medier", en: "Social media" },
  { value: "Campaign delivery", nb: "Kampanje", en: "Campaign" },
  { value: "3D modelling", nb: "3D og CGI", en: "3D and CGI" },
  { value: "Something else", nb: "Vet ikke ennå", en: "Not sure yet" },
];

/**
 * A short enquiry. With a Formspree endpoint it is sent from the page; without one, or when sending fails,
 * it opens in the visitor's own email app, ready to send, with the text to copy as a last resort.
 */
export function BriefForm({ email, phone, endpoint, initialType, initialReference }: { email?: string; phone?: string; endpoint?: string; initialType?: string; initialReference?: string }) {
  const { locale, t } = useLanguage();
  const [sent, setSent] = useState<Enquiry | null>(null);
  const [status, setStatus] = useState<"idle" | "sending" | "delivered" | "failed">("idle");
  const [problem, setProblem] = useState("");
  const [copied, setCopied] = useState(false);
  const result = useRef<HTMLElement>(null);
  const label = (value: string) => { const need = needs.find(item => item.value === value); return need ? need[locale] : ""; };
  const text = (item: Enquiry) => [
    `${t("Name", "Navn")}: ${item.name}`,
    ...(item.company ? [`${t("Company", "Bedrift")}: ${item.company}`] : []),
    ...(item.phone ? [`${t("Phone", "Telefon")}: ${item.phone}`] : []),
    ...(item.email ? [`${t("Email", "E-post")}: ${item.email}`] : []),
    ...(item.need ? [`${t("Need", "Trenger")}: ${label(item.need)}`] : []),
    "", item.message,
  ].join("\n");
  const subject = (item: Enquiry) => `${t("Enquiry", "Forespørsel")}${item.need ? ` – ${label(item.need)}` : ""}${item.company ? ` – ${item.company}` : ""}`;
  const mailto = (item: Enquiry) => `mailto:${email}?subject=${encodeURIComponent(subject(item))}&body=${encodeURIComponent(text(item))}`;
  const reveal = () => requestAnimationFrame(() => { result.current?.focus({ preventScroll: true }); result.current?.scrollIntoView({ behavior: "instant", block: "nearest" }); });

  async function deliver(form: HTMLFormElement, item: Enquiry) {
    setStatus("sending");
    const data = new FormData(form);
    data.set("need", label(item.need));
    data.set("_subject", subject(item));
    try {
      const response = await fetch(endpoint!, { method: "POST", body: data, headers: { Accept: "application/json" } });
      if (response.ok) { setStatus("delivered"); form.reset(); reveal(); return; }
      const body = await response.json().catch(() => ({})) as { errors?: { field?: string }[] };
      setProblem(body.errors?.some(error => error.field === "email") ? t("Check the email address.", "Sjekk e-postadressen.") : "");
    } catch { setProblem(""); }
    setStatus("failed"); reveal();
  }

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (status === "sending") return;
    const values = new FormData(event.currentTarget);
    const value = (key: string) => String(values.get(key) || "").trim();
    const next = { name: value("name"), company: value("company"), phone: value("phone"), email: value("email"), need: value("need"), message: value("message") };
    setSent(next); setCopied(false); setProblem("");
    if (endpoint) { void deliver(event.currentTarget, next); return; }
    setStatus("failed");
    if (email) window.location.href = mailto(next);
    reveal();
  }

  if (status === "delivered" && sent) return <div className="production-brief-area">
    <section className="production-brief-result" ref={result} tabIndex={-1} aria-label={t("Enquiry sent", "Forespørsel sendt")}>
      <div role="status"><h2>{t("Thanks, it's sent.", "Takk, den er sendt.")}</h2><p>{sent.phone ? t(`We'll call you on ${sent.phone}.`, `Vi ringer deg på ${sent.phone}.`) : t("We'll be in touch.", "Vi tar kontakt.")}</p></div>
      <div className="production-brief-actions"><button type="button" className="commercial-link" onClick={() => { setStatus("idle"); setSent(null); }}>{t("Send another", "Send en til")}</button></div>
    </section>
  </div>;

  return <div className="production-brief-area">
    <form onSubmit={submit} className="production-brief enquiry" onChange={() => { if (status === "failed") { setSent(null); setStatus("idle"); } }}>
      <fieldset className="enquiry-needs">
        <legend>{t("What do you need?", "Hva trenger dere?")}</legend>
        <div>{needs.map(need => <label key={need.value}><input type="radio" name="need" value={need.value} defaultChecked={need.value === initialType} /><span>{need[locale]}</span></label>)}</div>
      </fieldset>
      <div className="production-brief-row">
        <label>{t("Name", "Navn")}<input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={100} /></label>
        <label>{t("Company", "Bedrift")} <span className="production-brief-optional">{t("optional", "valgfritt")}</span><input name="company" autoComplete="organization" maxLength={120} /></label>
      </div>
      <div className="production-brief-row">
        <label>{t("Phone", "Telefon")}<input name="phone" autoComplete="tel" type="tel" inputMode="tel" required maxLength={40} placeholder="+47" /></label>
        <label>{t("Email", "E-post")} <span className="production-brief-optional">{t("optional", "valgfritt")}</span><input name="email" autoComplete="email" type="email" maxLength={160} /></label>
      </div>
      <label>{t("Message", "Melding")}<textarea name="message" required rows={4} maxLength={4000} defaultValue={initialReference ? t(`Something like ${initialReference}. `, `Noe i stil med ${initialReference}. `) : undefined}
        placeholder={t("What do you want to make, and when?", "Hva vil dere lage, og når?")} /></label>
      {/* Left empty by people; Formspree drops any submission that fills it. */}
      <div className="production-brief-trap" aria-hidden="true"><label>Website<input name="_gotcha" tabIndex={-1} autoComplete="off" /></label></div>
      <div className="production-brief-bottom">
        <p>{endpoint ? <>{t("We only use this to reply to you.", "Vi bruker det bare til å svare deg.")} <Link href="/privacy">{t("Privacy", "Personvern")}</Link></> : t("Opens your email with the message filled in.", "Åpner e-posten din med meldingen ferdig utfylt.")}</p>
        <button type="submit" disabled={status === "sending"}>{status === "sending" ? t("Sending…", "Sender …") : t("Send enquiry", "Send forespørsel")}<Arrow diagonal /></button>
      </div>
    </form>
    {sent && status === "failed" && <section className="production-brief-result" ref={result} tabIndex={-1} aria-label={t("Your message", "Meldingen din")}>
      {endpoint
        ? <div role="alert"><h2>{t("It didn't go through.", "Den ble ikke sendt.")}</h2><p>{problem || t(`Send it by email instead${phone ? `, or call ${phone}` : ""}.`, `Send den på e-post i stedet${phone ? `, eller ring ${phone}` : ""}.`)}</p></div>
        : <div role="status"><h2>{t("Almost there.", "Nesten ferdig.")}</h2><p>{t("Press send in the email that opened.", "Trykk send i e-posten som åpnet seg.")} {phone && t(`Didn't it open? Call ${phone}, or copy the message below and send it to ${email}.`, `Åpnet den seg ikke? Ring ${phone}, eller kopier meldingen under og send den til ${email}.`)}</p></div>}
      {!problem && <>
        <textarea className="production-brief-preview" readOnly value={text(sent)} rows={8} aria-label={t("Your message", "Meldingen din")} />
        <div className="production-brief-actions">
          {email && <a className="commercial-link" href={mailto(sent)}>{endpoint ? t("Send by email", "Send på e-post") : t("Open the email again", "Åpne e-posten igjen")}<Arrow diagonal /></a>}
          <button type="button" className="commercial-link" onClick={() => navigator.clipboard.writeText(text(sent)).then(() => setCopied(true), () => {})}>{copied ? t("Copied", "Kopiert") : t("Copy the message", "Kopier meldingen")}</button>
        </div>
      </>}
    </section>}
  </div>;
}
