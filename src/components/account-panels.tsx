import { useEffect, useState, type ChangeEvent } from "react";
import { BadgeCheck, ChevronLeft, ChevronRight, FileText, Save, ShieldCheck, UploadCloud, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard-layout";
import { StatusBadge, TranslatorAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/context/AppContext";
import { createUploadedDocument } from "@/lib/mock-documents";
import { createVerificationDocument } from "@/lib/verification-documents";
import { DOMAINS, LANGUAGES, TRANSLATOR_SERVICES, WILAYAS } from "@/data/constants";
import type { MockDocument, Translator } from "@/types";

export function ClientProfilePanel() {
  const { user, clients, updateClient } = useApp();
  const client = clients.find((item) => item.id === (user?.id ?? "c1")) ?? clients[0];
  const [form, setForm] = useState(client);
  useEffect(() => setForm(client), [client]);
  if (!client || !form) return null;
  const save = () => {
    if (!form.name.trim() || !form.email.includes("@") || !form.phone.trim() || !form.wilaya) {
      toast.error("Complete your name, email, phone number and wilaya.");
      return;
    }
    updateClient(client.id, form);
    toast.success("Profile changes saved");
  };
  return <>
    <DashboardPageHeader title="My profile" description="Manage the personal details associated with your client account." />
    <div className="surface-card max-w-3xl p-6 sm:p-8">
      <div className="grid gap-5 sm:grid-cols-2">
        <Field label="Full name" value={form.name} onChange={(name) => setForm({ ...form, name })} />
        <Field label="Email address" type="email" value={form.email} onChange={(email) => setForm({ ...form, email })} />
        <Field label="Phone number" type="tel" value={form.phone} onChange={(phone) => setForm({ ...form, phone })} />
        <div>
          <Label className="field-label">Wilaya</Label>
          <Select value={form.wilaya} onValueChange={(wilaya) => setForm({ ...form, wilaya })}>
            <SelectTrigger className="h-11"><SelectValue placeholder="Select your wilaya" /></SelectTrigger>
            <SelectContent>{WILAYAS.map((wilaya) => <SelectItem key={wilaya} value={wilaya}>{wilaya}</SelectItem>)}</SelectContent>
          </Select>
        </div>
      </div>
      <p className="mt-5 text-xs text-muted-foreground">Password changes are not available in this local prototype.</p>
      <Button onClick={save} className="mt-6 rounded-lg"><Save />Save profile</Button>
    </div>
  </>;
}

export function TranslatorProfilePanel() {
  const { user, translators, updateTranslator } = useApp();
  const translator = translators.find((item) => item.id === (user?.id ?? "t1")) ?? translators[0];
  const [form, setForm] = useState<Translator | undefined>(translator ? {
    ...translator,
    services: translator.services ?? [],
    qualifications: translator.qualifications ?? [],
    workSamples: translator.workSamples ?? [],
    plan: translator.plan ?? "Free",
    payoutAccountType: translator.payoutAccountType ?? "CCP",
    payoutAccountNumber: translator.payoutAccountNumber ?? "",
    accreditationNumber: translator.accreditationNumber ?? "",
    court: translator.court ?? "",
  } : undefined);
  useEffect(() => {
    if (!translator) return;
    setForm({
      ...translator,
      services: translator.services ?? [],
      qualifications: translator.qualifications ?? [],
      workSamples: translator.workSamples ?? [],
      plan: translator.plan ?? "Free",
      payoutAccountType: translator.payoutAccountType ?? "CCP",
      payoutAccountNumber: translator.payoutAccountNumber ?? "",
      accreditationNumber: translator.accreditationNumber ?? "",
      court: translator.court ?? "",
    });
  }, [translator]);
  const [step, setStep] = useState(0);
  const [source, setSource] = useState("Arabic");
  const [target, setTarget] = useState("French");
  const [error, setError] = useState("");
  if (!translator || !form) return null;
  const patch = (updates: Partial<Translator>) => {
    setForm((current) => current ? { ...current, ...updates } : current);
    setError("");
  };
  const qualifications = form.qualifications ?? [];
  const workSamples = form.workSamples ?? [];
  const save = () => {
    if (!form.firstName.trim() || !form.lastName.trim() || !form.email.includes("@") || !form.phone.trim() || !form.wilaya) {
      setError("Complete your name, email, phone number and wilaya.");
      setStep(0);
      return;
    }
    if (!form.languages.length || !form.domains.length || !form.services?.length) {
      setError("Add at least one language pair, specialization and service.");
      setStep(1);
      return;
    }
    if (form.type === "Official Certified Translator" && (
      !form.accreditationNumber?.trim() ||
      !form.court?.trim() ||
      !form.certificates.some((document) => document.url && !document.demoOnly)
    )) {
      setError("Add your accreditation number, court or judicial council, and accreditation document.");
      setStep(0);
      return;
    }
    if (!form.payoutAccountNumber?.trim()) {
      setError("Enter the account number where you want to receive payouts.");
      setStep(3);
      return;
    }
    setError("");
    updateTranslator(translator.id, form);
    toast.success("Translator profile saved");
  };
  const next = () => {
    if (step === 0 && (!form.firstName.trim() || !form.lastName.trim() || !form.email.includes("@") || !form.phone.trim() || !form.wilaya)) return setError("Complete your name, email, phone number and wilaya before continuing.");
    if (step === 1 && (!form.domains.length || !form.languages.length || !form.services?.length)) return setError("Select at least one specialization, service and language pair.");
    setError("");
    updateTranslator(translator.id, form);
    setStep((current) => Math.min(3, current + 1));
  };
  const addPair = () => {
    if (source === target) return setError("Source and target languages must be different.");
    if (form.languages.some((pair) => pair.source === source && pair.target === target)) return setError("This language pair is already listed.");
    patch({ languages: [...form.languages, { source, target }] }); setError("");
  };
  return <>
    <DashboardPageHeader title="My professional profile" description="Manage your information, services, qualifications, account plan and payout details. Changes are saved locally." />
    <Tabs value={String(step)} onValueChange={(value) => { setStep(Number(value)); setError(""); }}>
      <TabsList className="mb-6 grid h-auto w-full grid-cols-2 gap-1 lg:grid-cols-4">
        <TabsTrigger value="0" className="h-auto min-h-10 whitespace-normal px-2 py-2 text-xs sm:text-sm">Personal info</TabsTrigger>
        <TabsTrigger value="1" className="h-auto min-h-10 whitespace-normal px-2 py-2 text-xs sm:text-sm">Expertise &amp; services</TabsTrigger>
        <TabsTrigger value="2" className="h-auto min-h-10 whitespace-normal px-2 py-2 text-xs sm:text-sm">Qualifications &amp; works</TabsTrigger>
        <TabsTrigger value="3" className="h-auto min-h-10 whitespace-normal px-2 py-2 text-xs sm:text-sm">Account &amp; payouts</TabsTrigger>
      </TabsList>
      <div className="surface-card p-6 sm:p-8">
        <TabsContent value="0">
          <div className="flex flex-col gap-5 border-b pb-6 sm:flex-row sm:items-center">
            <TranslatorAvatar translator={{ ...translator, avatar: form.avatar }} size="lg" />
            <div>
              <Label className="field-label">Profile picture</Label>
              <label className="inline-flex cursor-pointer items-center gap-2 rounded-lg border px-3 py-2 text-xs font-semibold hover:bg-secondary">
                <UploadCloud className="size-4" />Choose image
                <input type="file" accept="image/*" className="sr-only" onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (!file) return;
                  const reader = new FileReader();
                  reader.onload = () => { if (typeof reader.result === "string") patch({ avatar: reader.result }); };
                  reader.readAsDataURL(file);
                }} />
              </label>
            </div>
          </div>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <Field label="First name" value={form.firstName} onChange={(firstName) => patch({ firstName })} />
            <Field label="Last name" value={form.lastName} onChange={(lastName) => patch({ lastName })} />
            <Field label="Phone number" type="tel" value={form.phone} onChange={(phone) => patch({ phone })} />
            <Field label="Email" type="email" value={form.email} onChange={(email) => patch({ email })} />
            <div>
              <Label className="field-label">Wilaya</Label>
              <Select value={form.wilaya} onValueChange={(wilaya) => patch({ wilaya })}>
                <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent>{WILAYAS.map((wilaya) => <SelectItem key={wilaya} value={wilaya}>{wilaya}</SelectItem>)}</SelectContent>
              </Select>
            </div>
            <div>
              <Label className="field-label">Translator type</Label>
              <Select value={form.type} onValueChange={(type) => {
                if (type === "Freelance Translator" || type === "Official Certified Translator") patch({ type });
              }}>
                <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="Freelance Translator">Freelance Translator</SelectItem>
                  <SelectItem value="Official Certified Translator">Official Certified Translator</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <p className="sm:col-span-2 text-xs text-muted-foreground">Password changes are not available in this local prototype.</p>
          </div>
        </TabsContent>
        <TabsContent value="1">
          <h2 className="text-base font-bold">Specializations</h2>
          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {DOMAINS.map((domain) => <label key={domain} className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm">
              <Checkbox checked={form.domains.includes(domain)} onCheckedChange={(checked) => patch({ domains: checked === true ? [...form.domains, domain] : form.domains.filter((item) => item !== domain) })} />{domain}
            </label>)}
          </div>
          <h2 className="mt-8 text-base font-bold">Services</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {TRANSLATOR_SERVICES.map((service) => <label key={service} className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 text-sm">
              <Checkbox checked={form.services?.includes(service) ?? false} onCheckedChange={(checked) => patch({ services: checked === true ? [...(form.services ?? []), service] : (form.services ?? []).filter((item) => item !== service) })} />{service}
            </label>)}
          </div>
          <div className="mt-7">
            <Label htmlFor="translator-bio" className="field-label">About you</Label>
            <Textarea id="translator-bio" value={form.bio} onChange={(event) => patch({ bio: event.target.value })} placeholder="Introduce your experience and approach to clients." className="min-h-28" />
          </div>
          <h2 className="mt-8 text-base font-bold">Language pairs</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-[1fr_1fr_auto]">
            <Select value={source} onValueChange={setSource}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent>{LANGUAGES.map((language) => <SelectItem key={language} value={language}>{language}</SelectItem>)}</SelectContent></Select>
            <Select value={target} onValueChange={setTarget}><SelectTrigger className="h-11"><SelectValue /></SelectTrigger><SelectContent>{LANGUAGES.map((language) => <SelectItem key={language} value={language}>{language}</SelectItem>)}</SelectContent></Select>
            <Button type="button" variant="outline" onClick={addPair}>Add pair</Button>
          </div>
          <div className="mt-4 space-y-2">
            {form.languages.map((pair, index) => <div key={`${pair.source}-${pair.target}`} className="flex items-center rounded-lg border p-3 text-sm">
              <span className="flex-1 font-medium">{pair.source} → {pair.target}</span>
              <Button type="button" variant="ghost" size="icon-sm" onClick={() => patch({ languages: form.languages.filter((_, itemIndex) => itemIndex !== index) })} aria-label={`Remove ${pair.source} to ${pair.target}`}><X /></Button>
            </div>)}
          </div>
        </TabsContent>
        <TabsContent value="2">
          <h2 className="text-base font-bold">Qualifications</h2>
          <p className="mt-1 text-xs text-muted-foreground">Upload your CV, education certificates and translation qualification or equivalent.</p>
          <DocumentUpload onFiles={(documents) => patch({ qualifications: [...qualifications, ...documents] })} />
          <DocumentList documents={qualifications} onRemove={(index) => patch({ qualifications: qualifications.filter((_, itemIndex) => itemIndex !== index) })} />
          {form.type === "Official Certified Translator" && <div className="mt-7 space-y-4 rounded-xl border p-4">
            <h3 className="text-sm font-bold">Sworn translator accreditation</h3>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Accreditation number" value={form.accreditationNumber ?? ""} onChange={(accreditationNumber) => patch({ accreditationNumber })} />
              <Field label="Court or judicial council" value={form.court ?? ""} onChange={(court) => patch({ court })} />
            </div>
            <p className="text-xs text-muted-foreground">Upload a real accreditation document for review. Certification is shown only after Admin approval.</p>
            <FileInput onFiles={(documents) => patch({ certificates: [...form.certificates, ...documents] })} />
            <div className="flex flex-wrap gap-2">{form.certificates.map((document, index) => <span key={`${document.name}-${index}`} className="rounded-lg bg-secondary px-2.5 py-1.5 text-xs">{document.name}</span>)}</div>
          </div>}
          <div className="mt-8 border-t pt-6">
            <div className="flex items-start justify-between gap-4">
              <div><h3 className="text-base font-bold">Previous work</h3><p className="mt-1 text-xs text-muted-foreground">Share up to three sample files with clients.</p></div>
              <span className="rounded-full bg-secondary px-2.5 py-1 text-xs font-semibold">{workSamples.length}/3</span>
            </div>
            {workSamples.length < 3 && <DocumentUpload maxFiles={3 - workSamples.length} onFiles={(documents) => patch({ workSamples: [...workSamples, ...documents] })} />}
            <DocumentList documents={workSamples} onRemove={(index) => patch({ workSamples: workSamples.filter((_, itemIndex) => itemIndex !== index) })} />
          </div>
        </TabsContent>
        <TabsContent value="3">
          <h2 className="text-base font-bold">Account type</h2>
          <p className="mt-1 text-xs text-muted-foreground">Premium is a simulated subscription in this prototype; no payment is collected.</p>
          <div className="mt-5 grid gap-4 md:grid-cols-2">
            {(["Free", "Premium"] as const).map((plan) => <button key={plan} type="button" onClick={() => patch({ plan })} aria-pressed={form.plan === plan} className={`rounded-xl border p-5 text-left transition ${form.plan === plan ? "border-primary bg-primary-soft/35 ring-1 ring-primary" : "hover:border-primary/50"}`}>
              <span className="flex items-center justify-between"><span className="text-base font-bold">{plan}</span>{plan === "Premium" && <BadgeCheck className="size-5 text-primary" />}</span>
              <span className="mt-2 block font-display text-2xl font-extrabold">{plan === "Premium" ? "3,000 DA" : "Free"}{plan === "Premium" && <span className="font-sans text-xs font-medium text-muted-foreground"> / month · trial</span>}</span>
              <span className="mt-3 block text-xs leading-5 text-muted-foreground">{plan === "Free" ? "Public profile and receive translation requests." : "Verification badge after Admin approval, priority listing, unlimited work, instant notifications, statistics, OCR and translation memory."}</span>
            </button>)}
          </div>
          <h2 className="mt-8 text-base font-bold">Payout details</h2>
          <p className="mt-1 text-xs text-muted-foreground">Set the account where your earnings should be sent. Details stay in this browser.</p>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <Label className="field-label">Account type</Label>
              <Select value={form.payoutAccountType ?? "CCP"} onValueChange={(value) => {
                if (value === "CCP" || value === "Bank") patch({ payoutAccountType: value });
              }}>
                <SelectTrigger className="h-11"><SelectValue /></SelectTrigger>
                <SelectContent><SelectItem value="CCP">CCP</SelectItem><SelectItem value="Bank">Bank account</SelectItem></SelectContent>
              </Select>
            </div>
            <Field label={form.payoutAccountType === "Bank" ? "Bank account number" : "CCP account number"} value={form.payoutAccountNumber ?? ""} onChange={(payoutAccountNumber) => patch({ payoutAccountNumber })} />
          </div>
          <h2 className="mt-8 border-t pt-6 text-base font-bold">Translation pricing</h2>
          <div className="mt-5 grid gap-5 sm:grid-cols-3">
            <NumberField id="translator-price-per-page" label="Price per page (DA)" value={form.pricePerPage} onChange={(pricePerPage) => patch({ pricePerPage, startingPrice: pricePerPage })} />
            <NumberField id="translator-price-per-word" label="Price per word (DA)" value={form.pricePerWord} onChange={(pricePerWord) => patch({ pricePerWord })} />
            <NumberField id="translator-fixed-price" label="Fixed document price (DA)" value={form.fixedPrice} onChange={(fixedPrice) => patch({ fixedPrice })} />
          </div>
          <label className="mt-6 flex items-center justify-between rounded-xl border p-4">
            <span><span className="block text-sm font-semibold">Custom quotations</span><span className="mt-1 block text-xs text-muted-foreground">Allow tailored prices after reviewing client documents.</span></span>
            <Switch aria-label="Custom quotations" checked={form.customQuote} onCheckedChange={(customQuote) => patch({ customQuote })} />
          </label>
          <div className="mt-7 rounded-xl bg-secondary/60 p-5">
            <h3 className="text-sm font-bold">Profile review</h3>
            <p className="mt-2 text-sm text-muted-foreground">{form.firstName} {form.lastName} · {form.type} · {form.plan}</p>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">{form.domains.join(", ")}<br />{form.languages.map((pair) => `${pair.source} → ${pair.target}`).join(" · ")}<br />{form.services?.join(", ")}</p>
          </div>
        </TabsContent>
        {error && <p role="alert" className="mt-5 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">{error}</p>}
        <div className="mt-8 flex items-center justify-between border-t pt-5">
          <Button type="button" variant="outline" disabled={step === 0} onClick={() => { setStep((current) => Math.max(0, current - 1)); setError(""); }}><ChevronLeft />Back</Button>
          {step < 3 ? <Button type="button" onClick={next}>Save &amp; continue<ChevronRight /></Button> : <Button type="button" onClick={save}><Save />Save professional profile</Button>}
        </div>
      </div>
    </Tabs>
  </>;
}

export function TranslatorVerificationPanel() {
  const { user, translators, submitVerification } = useApp();
  const translator = translators.find((item) => item.id === (user?.id ?? "t1")) ?? translators[0];
  const [documents, setDocuments] = useState<MockDocument[]>(translator?.certificates ?? []);
  const [editing, setEditing] = useState(false);
  useEffect(() => {
    if (translator) setDocuments(translator.certificates);
  }, [translator]);
  if (!translator) return null;
  const canSubmit = translator.verification !== "Pending Review" && (translator.verification !== "Verified" || editing);
  return <><DashboardPageHeader title="Verification" description="Submit official credentials for Admin review. Submitted documents remain unverified until an Admin reviews them." /><div className="surface-card max-w-3xl p-6 sm:p-8"><div className="flex items-center gap-4 rounded-xl bg-primary-soft/55 p-5"><span className="flex size-11 items-center justify-center rounded-xl bg-background text-primary"><ShieldCheck className="size-5" /></span><div><p className="text-xs text-muted-foreground">Current status</p><div className="mt-1"><StatusBadge status={translator.verification} /></div></div></div>{translator.verificationNote && <p className="mt-5 rounded-lg bg-destructive/10 p-4 text-sm text-destructive">{translator.verificationNote}</p>}<div className="mt-6"><div className="flex items-center justify-between"><h2 className="text-base font-bold">Certification documents</h2>{translator.verification === "Verified" && !editing && <Button variant="outline" size="sm" onClick={() => setEditing(true)}>Update documents</Button>}</div><div className="mt-4 space-y-2">{documents.map((document, index) => <div key={`${document.name}-${index}`} className="flex items-center gap-3 rounded-lg border p-3"><FileText className="size-4 text-primary" /><span className="min-w-0 flex-1 truncate text-sm">{document.name}</span><span className="text-xs text-muted-foreground">{document.size}</span>{document.url && <Button asChild variant="outline" size="sm"><a href={document.url} target="_blank" rel="noreferrer">Open document</a></Button>}</div>)}</div>{canSubmit && <div className="mt-4"><FileInput onFiles={(files) => setDocuments((current) => [...current, ...files])} /><Button className="mt-5" disabled={!documents.length} onClick={() => { const result = submitVerification(translator.id, documents); if (!result.ok) { toast.error(result.message); return; } setEditing(false); toast.success("Verification submitted for Admin review"); }}><BadgeCheck />Submit for review</Button></div>}{translator.verification === "Pending Review" && <p className="mt-4 text-sm text-muted-foreground">Your documents are waiting for an Admin decision.</p>}</div></div></>;
}

function Field({ label, value, onChange, type = "text" }: { label: string; value: string; onChange: (value: string) => void; type?: string }) {
  const id = `profile-${label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`;
  return <div><Label htmlFor={id} className="field-label">{label}</Label><Input id={id} type={type} value={value} onChange={(event) => onChange(event.target.value)} className="h-11" /></div>;
}

function DocumentUpload({ onFiles, maxFiles }: { onFiles: (files: MockDocument[]) => void; maxFiles?: number }) {
  const [error, setError] = useState("");
  const upload = async (event: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (!files.length) return;
    if (maxFiles !== undefined && files.length > maxFiles) {
      setError(`Select no more than ${maxFiles} additional file${maxFiles === 1 ? "" : "s"}.`);
      return;
    }
    const results = await Promise.allSettled(files.map(createUploadedDocument));
    const documents = results.flatMap((result) => result.status === "fulfilled" ? [result.value] : []);
    if (documents.length) onFiles(documents);
    setError(results.flatMap((result) => result.status === "rejected" ? [result.reason instanceof Error ? result.reason.message : "A file could not be read."] : []).join(" "));
  };
  return <div className="mt-4">
    <label className="flex cursor-pointer items-center justify-center gap-2 rounded-xl border border-dashed border-primary/30 bg-primary-soft/35 p-5 text-sm font-semibold text-primary">
      <UploadCloud className="size-5" />Choose files
      <input type="file" multiple className="sr-only" onChange={upload} />
    </label>
    {error && <p role="alert" className="mt-2 text-xs text-destructive">{error}</p>}
  </div>;
}

function DocumentList({ documents, onRemove }: { documents: MockDocument[]; onRemove: (index: number) => void }) {
  if (!documents.length) return <p className="mt-3 text-xs text-muted-foreground">No files uploaded yet.</p>;
  return <ul className="mt-3 space-y-2">
    {documents.map((document, index) => <li key={`${document.name}-${index}`} className="flex items-center gap-2 rounded-lg border p-3 text-sm">
      <FileText className="size-4 shrink-0 text-primary" />
      {document.url ? <a href={document.url} target="_blank" rel="noreferrer" className="min-w-0 flex-1 truncate font-medium text-primary hover:underline">{document.name}</a> : <span className="min-w-0 flex-1 truncate font-medium">{document.name}</span>}
      <span className="shrink-0 text-xs text-muted-foreground">{document.size}</span>
      <Button type="button" variant="ghost" size="icon-sm" onClick={() => onRemove(index)} aria-label={`Remove ${document.name}`}><X /></Button>
    </li>)}
  </ul>;
}

function NumberField({ id, label, value, onChange }: { id: string; label: string; value: number; onChange: (value: number) => void }) {
  return <div><Label htmlFor={id} className="field-label">{label}</Label><Input id={id} type="number" min={0} step={1} value={value} onChange={(event) => onChange(Number(event.target.value))} className="h-11" /></div>;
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
