"use client";

import { useRef, useState, type FormEvent } from "react";
import { Arrow } from "./icons";
import { useLanguage } from "./language-provider";
import { isStartingPoint, startingPoints, type StartingPoint } from "@/lib/starting-points";
import "@/app/commercial.css";

type PreparedBrief = { name: string; company: string; email: string; phone: string; type: string; budget: string; timing: string; idea: string; references: string; startingPoint: string };
const projectTypes = ["Film production", "Campaign delivery", "Ongoing content", "3D modelling", "VFX & post", "Something else"];

export function BriefForm({ email, initialType, initialStartingPoint, initialReference }: { email?: string; initialType?: string; initialStartingPoint?: StartingPoint; initialReference?: string }) {
  const { locale, t } = useLanguage();
  const [prepared, setPrepared] = useState<PreparedBrief | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");
  const result = useRef<HTMLElement>(null);
  const preview = useRef<HTMLTextAreaElement>(null);
  const typeLabel = (value: string) => ({ "Full production": t("Full production", "Hele produksjonen"), "Creative & direction": t("Concept & creative", "Idé og konsept"), "Film production": t("Film production", "Filmproduksjon"), "3D modelling": t("3D and CGI", "3D og CGI"), "VFX & post": "VFX & post", "Campaign delivery": t("Campaign content", "Kampanjeinnhold"), "Ongoing content": t("Social content", "Innhold til sosiale kanaler"), "Music video": t("Music video", "Musikkvideo"), "Fashion & culture": t("Fashion & culture", "Mote og kultur"), "Something else": t("Something else", "Noe annet") }[value] || value);
  const briefText = (prepared: PreparedBrief) => [t("35MM / Project brief", "35MM / Prosjektbrief"), "", `${t("Name", "Navn")}: ${prepared.name}`, `${t("Company / artist", "Bedrift / artist")}: ${prepared.company || "—"}`, `${t("Email", "E-post")}: ${prepared.email}`, ...(prepared.phone ? [`${t("Phone", "Telefon")}: ${prepared.phone}`] : []), `${t("Project", "Prosjekt")}: ${typeLabel(prepared.type) || t("Let’s discuss", "La oss snakke om det")}`, `${t("Starting point", "Utgangspunkt")}: ${isStartingPoint(prepared.startingPoint) ? startingPoints[prepared.startingPoint][locale] : t("To be discussed", "Avtales")}`, `${t("Budget", "Budsjett")}: ${prepared.budget || t("To be discussed", "Avtales")}`, `${t("Timing", "Tidspunkt")}: ${prepared.timing || t("To be discussed", "Avtales")}`, "", t("The idea", "Ideen"), prepared.idea, ...(prepared.references ? ["", t("References", "Referanser"), prepared.references] : [])].join("\n");
  const brief = prepared ? briefText(prepared) : "";
  const mailtoFor = (item: PreparedBrief) => `mailto:${email}?subject=${encodeURIComponent("35MM / " + (typeLabel(item.type) || t("Project enquiry", "Prosjektforespørsel")) + (item.company ? ` / ${item.company}` : ""))}&body=${encodeURIComponent(briefText(item))}`;

  function prepare(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const value = (key: string) => String(values.get(key) || "").trim();
    const idea = form.elements.namedItem("brief") as HTMLTextAreaElement;
    if (value("brief").length < 10) { idea.setCustomValidity(t("Tell us a little more about the idea (at least 10 characters).", "Fortell litt mer om ideen (minst 10 tegn).")); idea.reportValidity(); return; }
    const next = { name: value("name"), company: value("company"), email: value("email"), phone: value("phone"), type: value("type"), budget: value("budget"), timing: value("timing"), idea: value("brief"), references: value("references"), startingPoint: value("startingPoint") };
    setPrepared(next);
    setCopyStatus("idle");
    // One step: the enquiry opens ready to send in the visitor's own email app. The panel below stays as a fallback.
    if (email) window.location.href = mailtoFor(next);
    requestAnimationFrame(() => { result.current?.focus({ preventScroll: true }); result.current?.scrollIntoView({ behavior: "instant", block: "nearest" }); });
  }

  async function copyBrief() {
    try { await navigator.clipboard.writeText(brief); setCopyStatus("copied"); }
    catch { setCopyStatus("failed"); preview.current?.focus(); preview.current?.select(); }
  }

  return <div className="production-brief-area">
    <form onSubmit={prepare} className="production-brief" onChange={() => { setPrepared(null); setCopyStatus("idle"); }}>
      <p className="production-brief-intro">{t("Tell us about the project", "Fortell om prosjektet")}</p>
      <div className="production-brief-row">
        <label>{t("Your name", "Navnet ditt")}<input name="name" autoComplete="name" required pattern=".*\S.*" maxLength={100} placeholder={t("Full name", "Fullt navn")} /></label>
        <label>{t("Your email", "E-posten din")}<input name="email" autoComplete="email" type="email" inputMode="email" required maxLength={200} placeholder={t("you@company.com", "deg@bedrift.no")} /></label>
      </div>
      <label>{t("Phone", "Telefon")} <span className="production-brief-optional">{t("optional, if you would rather we call", "valgfritt, hvis dere heller vil bli ringt")}</span><input name="phone" autoComplete="tel" type="tel" inputMode="tel" maxLength={40} placeholder="+47" /></label>
      <label>{t("What are we making?", "Hva skal vi lage?")}<textarea name="brief" required minLength={10} maxLength={4000} rows={4} defaultValue={initialReference ? t(`Something like ${initialReference}: `, `Noe i stil med ${initialReference}: `) : undefined} onInput={event => event.currentTarget.setCustomValidity("")} placeholder={t("What do you want to make, who is it for, and when do you need it?", "Hva vil dere lage, hvem er det for, og når trenger dere det?")} /><span className="production-brief-hint">{t("A few sentences is enough.", "Noen setninger er nok.")}</span></label>
      <details className="production-brief-details">
        <summary><span>{t("Add some context", "Gi oss litt kontekst")}</span><span>{t("Optional", "Valgfritt")}<Arrow /></span></summary>
        <div className="production-brief-row"><label>{t("Company / artist", "Bedrift / artist")}<input name="company" autoComplete="organization" maxLength={120} placeholder={t("Who’s it for?", "Hvem er det for?")} /></label><label>{t("What do you need?", "Hva trenger dere?")}<select name="type" defaultValue={projectTypes.includes(initialType || "") ? initialType : ""}><option value="">{t("Let’s discuss", "La oss snakke om det")}</option>{projectTypes.map(type => <option key={type} value={type}>{typeLabel(type)}</option>)}</select></label></div>
        <label>{t("Your starting point", "Utgangspunktet deres")}<select name="startingPoint" defaultValue={initialStartingPoint || ""}><option value="">{t("Not decided yet", "Ikke avklart ennå")}</option>{(Object.keys(startingPoints) as StartingPoint[]).map(value => <option key={value} value={value}>{startingPoints[value][locale]}</option>)}</select></label>
        <div className="production-brief-row"><label>{t("Working budget", "Foreløpig budsjett")}<select name="budget" defaultValue=""><option value="">{t("Not decided yet", "Ikke avklart ennå")}</option><option value="Under NOK 100,000">{t("Under NOK 100,000", "Under 100 000 kr")}</option><option value="NOK 100,000–300,000">100 000–300 000 NOK</option><option value="NOK 300,000–750,000">300 000–750 000 NOK</option><option value="NOK 750,000+">750 000+ NOK</option></select></label><label>{t("Timing", "Tidspunkt")}<input name="timing" maxLength={150} placeholder={t("Launch date, season, or still open", "Lanseringsdato, sesong, eller åpent")} /></label></div>
        <label>{t("References / links", "Referanser / lenker")}<textarea name="references" maxLength={2000} rows={2} placeholder={t("A moodboard, a reference or an existing brief.", "Et moodboard, en referanse eller en eksisterende brief.")} /></label>
        <p className="production-brief-hint">{t("Budget helps shape the scope. These ranges are a guide, not a price list.", "Budsjettet hjelper oss å forme omfanget. Intervallene er veiledende, ikke en prisliste.")}</p>
      </details>
      <div className="production-brief-bottom"><p>{email ? t("The button opens your email app with everything filled in. Just press send.", "Knappen åpner e-posten din med alt ferdig utfylt. Du trykker bare send.") : t("You will get a draft to review and share yourself.", "Du får et utkast du kan lese gjennom og dele selv.")}</p><button type="submit">{email ? t("Send enquiry", "Send forespørsel") : t("Prepare my brief", "Lag prosjektbrief")}<Arrow diagonal /></button></div>
      <noscript><p>{t("Brief preparation needs JavaScript.", "For å lage en brief må JavaScript være aktivert.")} {email && <a href={`mailto:${email}`}>{email}</a>}</p></noscript>
    </form>
    {prepared && <section className="production-brief-result" ref={result} tabIndex={-1} aria-label={t("Your prepared brief", "Din ferdige brief")}>
      <div role="status"><h2>{email ? t("Almost there.", "Nesten ferdig.") : t("Brief ready.", "Briefen er klar.")}</h2><p>{email ? t(`Your enquiry has opened in your email app: press send there. Didn't it open? Copy the text below and send it to ${email}.`, `Forespørselen er åpnet i e-postprogrammet ditt: trykk send der. Åpnet den seg ikke? Kopier teksten under og send den til ${email}.`) : t("Your brief is ready. Nothing has been sent. Save it and share it with your 35MM contact.", "Briefen er klar. Ingenting er sendt. Lagre den og del den med kontakten din i 35MM.")}</p></div>
      <textarea className="production-brief-preview" ref={preview} readOnly value={brief} rows={13} aria-label={t("Prepared brief text", "Teksten i den ferdige briefen")} />
      <div className="production-brief-actions">{email && <a className="commercial-link" href={mailtoFor(prepared)}>{t("Open the email again", "Åpne e-posten igjen")}<Arrow diagonal /></a>}<a className="commercial-link" href={`data:text/plain;charset=utf-8,${encodeURIComponent(brief)}`} download="35mm-project-brief.txt">{t("Download brief", "Last ned brief")}<Arrow /></a><button type="button" className="commercial-link" onClick={copyBrief}>{copyStatus === "copied" ? t("Copied", "Kopiert") : t("Copy brief", "Kopier brief")}</button></div>
      <p className="production-brief-copy-status" role="status">{copyStatus === "failed" ? t("Your browser couldn’t copy the brief. The text is selected: copy it manually, or download the file.", "Nettleseren kunne ikke kopiere briefen. Teksten er markert: kopier den manuelt, eller last ned filen.") : copyStatus === "copied" ? t("Brief copied. Ready to share.", "Briefen er kopiert. Klar til å deles.") : ""}</p>
    </section>}
  </div>;
}

