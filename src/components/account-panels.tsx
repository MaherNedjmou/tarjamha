import { useEffect, useState, type ChangeEvent } from "react";
import { BadgeCheck, Check, ChevronLeft, ChevronRight, FileText, RotateCcw, Save, ShieldCheck, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard-layout";
import { ConfirmAction, StatusBadge, TranslatorAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/context/AppContext";
import { CHAT_ENABLED } from "@/lib/features";
import { createVerificationDocument } from "@/lib/verification-documents";
import { DOMAINS, LANGUAGES, WILAYAS } from "@/data/constants";
import type { LanguagePair, MockDocument, Translator, TranslatorType } from "@/types";

export function ClientProfilePanel() {
  const { user, clients, updateClient } = useApp();
  const client = clients.find((item) => item.id === (user?.id ?? "c1")) ?? clients[0];
  const [form, setForm] = useState(client);
  if (!client || !form) return null;
  const save = () => {
    if (!form.name.trim() || !form.email.includes("@")) {
      toast.error("Enter a valid name and email address.");
      return;
    }
    updateClient(client.id, form);
    toast.success("Profile changes saved");
  };
  return <><DashboardPageHeader title="My profile" description="Keep your contact and organization details up to date." /><div className="surface-card max-w-3xl p-6 sm:p-8"><div className="grid gap-5 sm:grid-cols-2"><Field label="Full name" value={form.name} onChange={(name) => setForm({ ...form, name })} /><Field label="Email address" type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} /><Field label="Phone number" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} /><Field label="Company" value={form.company} onChange={(company) => setForm({ ...form, company })} /><div><Label className="field-label">Wilaya</Label><Select value={form.wilaya} onValueChange={(wilaya) => setForm({ ...form, wilaya })}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent>{WILAYAS.map((wilaya) => <SelectItem key={wilaya} value={wilaya}>{wilaya}</SelectItem>)}</SelectContent></Select></div></div><Button onClick={save} className="mt-7 rounded-lg"><Save />Save profile</Button></div></>;
}

export function TranslatorProfilePanel() {
  const { user, translators, updateTranslator } = useApp();
  const translator = translators.find((item) => item.id === (user?.id ?? "t1")) ?? translators[0];
  const [form, setForm] = useState<Translator | undefined>(translator);
  const [step, setStep] = useState(0);
  const [source, setSource] = useState("Arabic");
  const [target, setTarget] = useState("French");
  const [error, setError] = useState("");
  if (!translator || !form) return null;
  const patch = (updates: Partial<Translator>) => setForm((current) => current ? { ...current, ...updates } : current);
  const save = () => { updateTranslator(translator.id, form); toast.success("Translator profile saved"); };
  const next = () => {
    if (step === 0 && (!form.firstName.trim() || !form.lastName.trim() || !form.email.includes("@"))) return setError("Complete your name and a valid email before continuing.");
    if (step === 1 && (!form.domains.length || !form.languages.length)) return setError("Select at least one domain and one language pair.");
    setError(""); updateTranslator(translator.id, form); setStep((current) => Math.min(2, current + 1));
  };
  const addPair = () => {
    if (source === target) return setError("Source and target languages must be different.");
    if (form.languages.some((pair) => pair.source === source && pair.target === target)) return setError("This language pair is already listed.");
    patch({ languages: [...form.languages, { source, target }] }); setError("");
  };
  return <><DashboardPageHeader title="My professional profile" description="Complete your details, expertise and pricing. Changes are saved locally at every step." /><div className="mb-6 grid grid-cols-3 gap-2">{["Personal information", "Expertise & languages", "Pricing & review"].map((label, index) => <button key={label} onClick={() => setStep(index)} className={`rounded-xl border p-3 text-left text-xs font-semibold ${index === step ? "border-primary bg-primary-soft text-primary" : "bg-background text-muted-foreground"}`}><span className="mr-2 inline-flex size-5 items-center justify-center rounded-full bg-background text-[10px]">{index < step ? <Check className="size-3" /> : index + 1}</span><span className="hidden sm:inline">{label}</span></button>)}</div><div className="surface-card p-6 sm:p-8">
    {step === 0 && <div><div className="flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-center"><TranslatorAvatar translator={{ ...translator, avatar: form.avatar }} size="lg" /><div><Label className="field-label">Profile picture</Label><label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-secondary"><UploadCloud className="size-4" />Choose image<input type="file" accept="image/*" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (!file) return; const reader = new FileReader(); reader.onload = () => { if (typeof reader.result === "string") patch({ avatar: reader.result }); }; reader.readAsDataURL(file); }} /></label></div></div><div className="mt-6 grid gap-5 sm:grid-cols-2"><Field label="First name" value={form.firstName} onChange={(firstName) => patch({ firstName })} /><Field label="Last name" value={form.lastName} onChange={(lastName) => patch({ lastName })} /><Field label="Phone number" value={form.phone} onChange={(phone) => patch({ phone })} /><Field label="Email" type="email" value={form.email} onChange={(email) => patch({ email })} /><div><Label className="field-label">Wilaya</Label><Select value={form.wilaya} onValueChange={(wilaya) => patch({ wilaya })}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent>{WILAYAS.map((wilaya) => <SelectItem key={wilaya} value={wilaya}>{wilaya}</SelectItem>)}</SelectContent></Select></div><Field label="City" value={form.city} onChange={(city) => patch({ city })} /><div className="sm:col-span-2"><Label className="field-label">Translator type</Label><Select value={form.type} onValueChange={(type) => patch({ type: type as TranslatorType })}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="Freelance Translator">Freelance Translator</SelectItem><SelectItem value="Official Certified Translator">Official Certified Translator</SelectItem></SelectContent></Select></div><div className="sm:col-span-2"><Label className="field-label">Professional biography</Label><Textarea value={form.bio} onChange={(event) => patch({ bio: event.target.value })} className="min-h-28" /></div>{form.type === "Official Certified Translator" && <div className="sm:col-span-2"><Label className="field-label">Certification and supporting documents</Label><FileInput onFiles={(certificates) => patch({ certificates: [...form.certificates, ...certificates] })} /><div className="mt-2 flex flex-wrap gap-2">{form.certificates.map((document) => <span key={document.name} className="rounded-lg bg-secondary px-2.5 py-1.5 text-xs">{document.name}</span>)}</div></div>}</div></div>}
    {step === 1 && <div><h2 className="text-base font-bold">Specializations</h2><div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">{DOMAINS.map((domain) => <label key={domain} className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm"><Checkbox checked={form.domains.includes(domain)} onCheckedChange={(checked) => patch({ domains: checked === true ? [...form.domains, domain] : form.domains.filter((item) => item !== domain) })} />{domain}</label>)}</div><h2 className="mt-8 text-base font-bold">Language pairs</h2><div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]"><Select value={source} onValueChange={setSource}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent>{LANGUAGES.map((language) => <SelectItem key={language} value={language}>{language}</SelectItem>)}</SelectContent></Select><Select value={target} onValueChange={setTarget}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent>{LANGUAGES.map((language) => <SelectItem key={language} value={language}>{language}</SelectItem>)}</SelectContent></Select><Button type="button" variant="outline" onClick={addPair}>Add pair</Button></div><div className="mt-4 space-y-2">{form.languages.map((pair, index) => <div key={`${pair.source}-${pair.target}`} className="flex items-center rounded-lg border p-3 text-sm"><span className="flex-1 font-medium">{pair.source} → {pair.target}</span><Button variant="ghost" size="icon-sm" onClick={() => patch({ languages: form.languages.filter((_, itemIndex) => itemIndex !== index) })} aria-label={`Remove ${pair.source} to ${pair.target}`}><X /></Button></div>)}</div></div>}
    {step === 2 && <div><h2 className="text-base font-bold">Pricing configuration</h2><div className="mt-5 grid gap-5 sm:grid-cols-3"><NumberField label="Price per page (DA)" value={form.pricePerPage} onChange={(pricePerPage) => patch({ pricePerPage, startingPrice: pricePerPage })} /><NumberField label="Price per word (DA)" value={form.pricePerWord} onChange={(pricePerWord) => patch({ pricePerWord })} /><NumberField label="Fixed document price (DA)" value={form.fixedPrice} onChange={(fixedPrice) => patch({ fixedPrice })} /></div><label className="mt-6 flex items-center justify-between rounded-xl border p-4"><span><span className="block text-sm font-semibold">Custom quotations</span><span className="mt-1 block text-xs text-muted-foreground">Allow tailored prices after reviewing client documents.</span></span><Switch checked={form.customQuote} onCheckedChange={(customQuote) => patch({ customQuote })} /></label><div className="mt-7 rounded-xl bg-secondary/60 p-5"><h3 className="text-sm font-bold">Profile review</h3><p className="mt-2 text-sm text-muted-foreground">{form.firstName} {form.lastName} · {form.type}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">{form.domains.join(", ")}<br />{form.languages.map((pair) => `${pair.source} → ${pair.target}`).join(" · ")}</p></div></div>}
    {error && <p role="alert" className="mt-5 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">{error}</p>}<div className="mt-8 flex items-center justify-between border-t pt-5"><Button variant="outline" disabled={step === 0} onClick={() => { setStep((current) => Math.max(0, current - 1)); setError(""); }}><ChevronLeft />Back</Button>{step < 2 ? <Button onClick={next}>Save & continue<ChevronRight /></Button> : <Button onClick={save}><Save />Save professional profile</Button>}</div>
  </div></>;
}

export function TranslatorVerificationPanel() {
  const { user, translators, submitVerification } = useApp();
  const translator = translators.find((item) => item.id === (user?.id ?? "t1")) ?? translators[0];
  const [documents, setDocuments] = useState<MockDocument[]>(translator?.certificates ?? []);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (translator) setDocuments(translator.certificates);
  }, [translator?.id, translator?.certificates]);
  if (!translator) return null;
  const canSubmit = translator.verification !== "Pending Review" && (translator.verification !== "Verified" || editing);
  return <><DashboardPageHeader title="Verification" description="Submit official credentials for Admin review. Submitted documents remain unverified until an Admin reviews them." /><div className="surface-card max-w-3xl p-6 sm:p-8"><div className="flex items-center gap-4 rounded-xl bg-primary-soft/55 p-5"><span className="flex size-11 items-center justify-center rounded-xl bg-background text-primary"><ShieldCheck className="size-5" /></span><div><p className="text-xs text-muted-foreground">Current status</p><div className="mt-1"><StatusBadge status={translator.verification} /></div></div></div>{translator.verificationNote && <p className="mt-5 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">{translator.verificationNote}</p>}<div className="mt-6"><div className="flex items-center justify-between"><h2 className="text-base font-bold">Certification documents</h2>{translator.verification === "Verified" && !editing && <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Update documents</Button>}</div><div className="mt-4 space-y-2">{documents.map((document, index) => <div key={`${document.name}-${index}`} className="flex items-center gap-3 rounded-lg border p-3"><FileText className="size-4 text-primary" /><span className="min-w-0 flex-1 truncate text-sm">{document.name}</span><span className="text-xs text-muted-foreground">{document.size}</span>{document.url && <Button asChild variant="outline" size="sm"><a href={document.url} target="_blank" rel="noreferrer">Open document</a></Button>}</div>)}</div>{canSubmit && <div className="mt-4"><FileInput onFiles={(files) => setDocuments((current) => [...current, ...files])} /><Button className="mt-5" disabled={!documents.length} onClick={() => { const result = submitVerification(translator.id, documents); if (!result.ok) { toast.error(result.message); return; } setEditing(false); toast.success("Verification submitted for Admin review"); }}><BadgeCheck />Submit for review</Button></div>}{translator.verification === "Pending Review" && <p className="mt-4 text-sm text-muted-foreground">Your documents are waiting for an Admin decision.</p>}</div></div></>;
}

export function SettingsPanel() {
  const { user, commissionRate, setCommissionRate, resetDemo } = useApp();
  const [rate, setRate] = useState(commissionRate);
  const [orderEmails, setOrderEmails] = useState(true);
  const [messageEmails, setMessageEmails] = useState(true);
  useEffect(() => {
    const saved = localStorage.getItem("translora-notification-preferences");
    if (saved) { const parsed = JSON.parse(saved) as { orderEmails: boolean; messageEmails: boolean }; setOrderEmails(parsed.orderEmails); setMessageEmails(parsed.messageEmails); }
  }, []);
  return <><DashboardPageHeader title="Settings" description="Manage prototype preferences and local demo data." /><div className="max-w-3xl space-y-6">{user?.role === "admin" && <section className="surface-card p-6"><h2 className="text-base font-bold">Platform commission</h2><p className="mt-1 text-xs text-muted-foreground">All translator net earnings and Admin revenue recalculate from this rate.</p><div className="mt-5 flex items-end gap-3"><div className="max-w-40"><Label htmlFor="commission" className="field-label">Commission (%)</Label><Input id="commission" type="number" min="0" max="50" value={rate} onChange={(event) => setRate(Number(event.target.value))} /></div><Button onClick={() => { setCommissionRate(rate); toast.success("Commission rate updated"); }}>Save rate</Button></div></section>}<section className="surface-card p-6"><h2 className="text-base font-bold">Notification preferences</h2><div className="mt-5 space-y-4"><Preference label="Order status emails" text="Simulated notifications for quotations, deliveries and revisions." checked={orderEmails} onChange={setOrderEmails} />{CHAT_ENABLED && <Preference label="New message emails" text="Simulated notifications when a new order message arrives." checked={messageEmails} onChange={setMessageEmails} />}</div><Button className="mt-5" onClick={() => { localStorage.setItem("translora-notification-preferences", JSON.stringify({ orderEmails, messageEmails })); toast.success("Notification preferences saved"); }}><Save />Save preferences</Button></section><section className="surface-card p-6"><h2 className="text-base font-bold">Demo data</h2><p className="mt-2 text-sm leading-6 text-muted-foreground">Restore the original translators, clients, orders, payments{CHAT_ENABLED ? " and conversations" : ""}. This cannot be undone.</p><ConfirmAction destructive trigger={<Button variant="outline" className="mt-4 text-destructive"><RotateCcw />Reset demo data</Button>} title="Reset demo data" description="Restore all original mock records and remove every change saved in this browser?" onConfirm={() => { resetDemo(); toast.success("Demo data restored"); }} /></section></div></>;
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (value: string) => void; type?: string }) {
  return <div><Label className="field-label">{label}</Label><Input type={type} value={value} onChange={(event) => onChange(event.target.value)} className="h-11" /></div>;
}
function NumberField({ label, value, onChange }: { label: string; value: number; onChange: (value: number) => void }) {
  return <div><Label className="field-label">{label}</Label><Input type="number" min="0" value={value} onChange={(event) => onChange(Number(event.target.value))} className="h-11" /></div>;
}
function FileInput({ onFiles }: { onFiles: (files: MockDocument[]) => void }) {
  const [error, setError] = useState("");
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (files.length === 0) return;
    const results = await Promise.allSettled(files.map(createVerificationDocument));
    const documents = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
    if (documents.length) onFiles(documents);
    setError(results.flatMap((result) => result.status === "rejected" ? [result.reason instanceof Error ? result.reason.message : "A document could not be read."] : []).join(" "));
  };
  return <div><label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/30 bg-primary-soft/35 p-5 text-sm font-semibold text-primary"><UploadCloud className="size-5" />Upload PDF credentials<input type="file" accept=".pdf,application/pdf" multiple className="sr-only" onChange={upload} /></label><p className="mt-2 text-xs text-muted-foreground">Files are saved locally for Admin review. Uploading does not verify a credential.</p>{error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}</div>;
}
function Preference({ label, text, checked, onChange }: { label: string; text: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return <label className="flex items-center justify-between gap-4 rounded-xl border p-4"><span><span className="block text-sm font-semibold">{label}</span><span className="mt-1 block text-xs text-muted-foreground">{text}</span></span><Switch checked={checked} onCheckedChange={onChange} /></label>;
}
