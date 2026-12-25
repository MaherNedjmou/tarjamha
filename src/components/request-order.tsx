import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, CalendarDays, FileText, Info, LockKeyhole, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/public-layout";
import { TranslatorAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/context/AppContext";
import { DOMAINS, LANGUAGES } from "@/data/constants";
import type { MockDocument } from "@/types";

function sizeLabel(bytes: number) {
  return bytes > 1024 * 1024 ? `${(bytes / 1024 / 1024).toFixed(1)} MB` : `${Math.max(1, Math.round(bytes / 1024))} KB`;
}

export function RequestOrderPage({ translatorId, dashboardEmbedded = false }: { translatorId: string; dashboardEmbedded?: boolean }) {
  const { user, translators, createOrder, hydrated } = useApp();
  const navigate = useNavigate();
  const translator = translators.find((item) => item.id === translatorId);
  const [title, setTitle] = useState("");
  const [documents, setDocuments] = useState<MockDocument[]>([]);
  const [source, setSource] = useState("");
  const [target, setTarget] = useState("");
  const [domain, setDomain] = useState("");
  const [instructions, setInstructions] = useState("");
  const [deadline, setDeadline] = useState("");
  const [error, setError] = useState("");

  if (!hydrated) return null;

  if (dashboardEmbedded && user?.role !== "client") return <div className="surface-card p-6 sm:p-8"><h1 className="text-xl font-bold">This request form is only available to client accounts.</h1><Button asChild className="mt-5"><Link to="/dashboard">Return to dashboard</Link></Button></div>;

  if (!translator) return dashboardEmbedded
    ? <div className="surface-card p-6 sm:p-8"><h1 className="text-2xl font-bold">Translator not found</h1><Button asChild className="mt-5"><Link to="/dashboard/$section" params={{ section: "find" }}>Back to marketplace</Link></Button></div>
    : <PublicLayout><div className="page-container py-20"><h1 className="text-2xl font-bold">Translator not found</h1><Button asChild className="mt-5"><Link to="/find-translators">Back to marketplace</Link></Button></div></PublicLayout>;

  const submit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return setError("Give your project a short, descriptive title.");
    if (!documents.length) return setError("Add at least one document to translate.");
    if (!source || !target || !domain) return setError("Choose the source language, target language and domain.");
    if (source === target) return setError("Source and target languages must be different.");
    if (!deadline) return setError("Choose your desired delivery deadline.");
    setError("");
    const id = createOrder({ translatorId: translator.id, title: title.trim(), documents, sourceLanguage: source, targetLanguage: target, domain, instructions: instructions.trim(), deadline });
    toast.success("Translation request submitted", { description: `${translator.name} can now review your documents and send a quotation.` });
    if (dashboardEmbedded) {
      void navigate({ to: "/dashboard/$section", params: { section: "orders" }, search: { q: id } });
    } else {
      void navigate({ to: "/orders/$orderId", params: { orderId: id } });
    }
  };

  const form = <><div className="border-b bg-secondary/35"><div className={dashboardEmbedded ? "py-5" : "page-container py-8"}><Button asChild variant="ghost" size="sm" className="-ml-2 mb-4 text-muted-foreground">{dashboardEmbedded ? <Link to="/dashboard/$section" params={{ section: "find" }}><ArrowLeft />Back to translators</Link> : <Link to="/translators/$translatorId" params={{ translatorId: translator.id }}><ArrowLeft />Back to profile</Link>}</Button><h1 className="font-display text-3xl font-extrabold">Request a translation</h1><p className="mt-2 text-sm text-muted-foreground">Tell {translator.firstName} about your documents and desired delivery.</p></div></div><form onSubmit={submit} className={dashboardEmbedded ? "grid items-start gap-6 py-6 lg:grid-cols-[minmax(0,1fr)_20rem]" : "page-container grid items-start gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_20rem]"}><main className="surface-card p-6 sm:p-8"><div className="space-y-6"><div><Label htmlFor="project-title" className="field-label">Project title</Label><Input id="project-title" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="e.g. Certified translation of birth certificate" className="h-11 rounded-lg" /></div><div><Label className="field-label">Documents to translate <span className="text-destructive">*</span></Label><label className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-primary/30 bg-primary-soft/35 px-5 py-8 text-center transition hover:bg-primary-soft/60"><UploadCloud className="size-7 text-primary" /><span className="mt-3 text-sm font-semibold">Choose files or drop them here</span><span className="mt-1 text-xs text-muted-foreground">PDF, DOCX, images or spreadsheets · Multiple files supported</span><input type="file" multiple className="sr-only" onChange={(event) => { const files = Array.from(event.target.files ?? []).map((file) => ({ name: file.name, size: sizeLabel(file.size), type: file.type || "application/octet-stream" })); setDocuments((current) => [...current, ...files]); }} /></label><p className="mt-2 text-[11px] text-muted-foreground">Files are simulated locally. Only their names and sizes are retained.</p>{documents.length > 0 && <div className="mt-3 space-y-2">{documents.map((document, index) => <div key={`${document.name}-${index}`} className="flex items-center gap-3 rounded-lg border p-3"><FileText className="size-4 shrink-0 text-primary" /><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{document.name}</p><p className="text-xs text-muted-foreground">{document.size}</p></div><Button type="button" variant="ghost" size="icon-sm" onClick={() => setDocuments((current) => current.filter((_, itemIndex) => itemIndex !== index))} aria-label={`Remove ${document.name}`}><X /></Button></div>)}</div>}</div><div className="grid gap-5 sm:grid-cols-2"><FormSelect id="source" label="Source language" value={source} onChange={setSource} options={[...LANGUAGES]} placeholder="Select language" /><FormSelect id="target" label="Target language" value={target} onChange={setTarget} options={[...LANGUAGES]} placeholder="Select language" /></div><FormSelect id="domain" label="Translation domain" value={domain} onChange={setDomain} options={[...DOMAINS]} placeholder="Select a specialist domain" /><div><Label htmlFor="instructions" className="field-label">Instructions for the translator</Label><Textarea id="instructions" value={instructions} onChange={(event) => setInstructions(event.target.value)} placeholder="Include preferred terminology, formatting requirements, intended audience or certification needs…" className="min-h-32 rounded-lg" /></div><div><Label htmlFor="deadline" className="field-label">Desired deadline</Label><div className="relative"><CalendarDays className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input id="deadline" type="date" min="2026-12-24" value={deadline} onChange={(event) => setDeadline(event.target.value)} className="h-11 rounded-lg pl-10" /></div></div>{error && <p role="alert" className="rounded-lg bg-destructive/10 px-4 py-3 text-sm font-medium text-destructive">{error}</p>}</div></main><aside className="space-y-5 lg:sticky lg:top-24"><div className="surface-card p-5"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Your translator</p><div className="mt-4 flex items-center gap-3"><TranslatorAvatar translator={translator} size="md" /><div><p className="text-sm font-bold">{translator.name}</p><p className="mt-1 text-xs text-muted-foreground">{translator.type}</p></div></div><div className="mt-5 border-t pt-4 text-xs leading-5 text-muted-foreground">Starting rate<strong className="mt-1 block font-display text-xl text-foreground">{translator.startingPrice.toLocaleString("fr-DZ")} DA / page</strong></div></div><div className="surface-card p-5"><h2 className="text-sm font-bold">Review your request</h2><dl className="mt-3 space-y-2 text-xs"><div className="flex justify-between gap-3"><dt className="text-muted-foreground">Project</dt><dd className="max-w-[65%] truncate text-right font-medium">{title.trim() || "Not entered"}</dd></div><div className="flex justify-between gap-3"><dt className="text-muted-foreground">Languages</dt><dd className="text-right font-medium">{source && target ? `${source} → ${target}` : "Not selected"}</dd></div><div className="flex justify-between gap-3"><dt className="text-muted-foreground">Specialization</dt><dd className="text-right font-medium">{domain || "Not selected"}</dd></div><div className="flex justify-between gap-3"><dt className="text-muted-foreground">Deadline</dt><dd className="text-right font-medium">{deadline || "Not selected"}</dd></div><div className="flex justify-between gap-3"><dt className="text-muted-foreground">Documents</dt><dd className="text-right font-medium">{documents.length}</dd></div></dl></div><div className="rounded-xl border bg-primary-soft/45 p-4"><div className="flex gap-3"><Info className="size-5 shrink-0 text-primary" /><p className="text-xs leading-5 text-muted-foreground">No payment is due now. The translator will review your request and send a quotation after accepting it.</p></div></div><Button type="submit" size="lg" className="h-12 w-full rounded-xl">Submit request<ArrowRight /></Button><p className="flex items-center justify-center gap-1.5 text-[11px] text-muted-foreground"><LockKeyhole className="size-3.5" />Your project details stay in this browser</p></aside></form></>;
  return dashboardEmbedded ? form : <PublicLayout>{form}</PublicLayout>;
}

function FormSelect({ id, label, value, onChange, options, placeholder }: { id: string; label: string; value: string; onChange: (value: string) => void; options: string[]; placeholder: string }) {
  return <div><Label htmlFor={id} className="field-label">{label}</Label><Select value={value} onValueChange={onChange}><SelectTrigger id={id} className="h-11 rounded-lg"><SelectValue placeholder={placeholder} /></SelectTrigger><SelectContent>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent></Select></div>;
}
