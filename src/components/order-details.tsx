import { useState } from "react";
import { Link } from "@tanstack/react-router";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  BadgeCheck,
  Banknote,
  CalendarDays,
  Check,
  CheckCircle2,
  Clock3,
  Download,
  FileCheck2,
  FileText,
  Flag,
  Languages,
  MessageSquareText,
  RotateCcw,
  Send,
  Star,
  UploadCloud,
  UserRound,
  XCircle,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/brand";
import { AdminTranslatorProfileLink, ConfirmAction, EmptyState, OrderProgress, StatusBadge, TranslatorAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/context/AppContext";
import { REVISION_REASONS } from "@/data/constants";
import { canRequestRevision, canTranslatorViewClient, downloadMockDocument, formatDZD, MAX_REVISION_APPEALS, MAX_TRANSLATION_PROGRESS, splitOrderAmount } from "@/lib/order-utils";
import type { Client, MockDocument, Order, Review } from "@/types";
import { CHAT_ENABLED } from "@/lib/features";

export function OrderDetailsPage({ orderId }: { orderId: string }) {
  const { user, orders, translators, clients, conversations, commissionRate, updateOrder, updateTranslatorProgress, openDispute, resolveDispute } = useApp();
  const order = orders.find((item) => item.id === orderId);
  const role = user?.role ?? "client";
  if (!order) return <div className="min-h-screen bg-secondary/35 p-6"><div className="mx-auto max-w-3xl"><Logo /><div className="mt-10"><EmptyState title="Order not found" description="This order may have been removed when the demo data was reset." action={<Button asChild><Link to="/dashboard">Return to dashboard</Link></Button>} /></div></div></div>;
  const translator = translators.find((item) => item.id === order.translatorId);
  const client = clients.find((item) => item.id === order.clientId);
  const conversation = conversations.find((item) => item.orderId === order.id);
  const amounts = splitOrderAmount(order.price, commissionRate);

  const simpleUpdate = (status: Order["status"], label: string, detail: string, progress?: number) => {
    const result = updateOrder(order.id, { status, ...(progress === undefined ? {} : { progress }) }, label, detail);
    if (!result.ok) return toast.error(result.message);
    toast.success(label);
  };

  return <div className="min-h-screen bg-secondary/35"><header className="sticky top-0 z-30 border-b bg-background/95 backdrop-blur-md"><div className="mx-auto flex h-[4.5rem] max-w-[90rem] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8"><Logo /><div className="flex items-center gap-2"><Button asChild variant="ghost" size="sm" className="text-muted-foreground"><Link to="/dashboard">Dashboard</Link></Button><Button asChild variant="outline" size="sm" className="rounded-lg"><Link to="/dashboard/$section" params={{ section: "orders" }}><ArrowLeft />All orders</Link></Button></div></div></header><main className="mx-auto max-w-[90rem] p-4 sm:p-6 lg:p-8">
    <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex flex-wrap items-center gap-3"><h1 className="font-display text-2xl font-extrabold sm:text-3xl">{order.title}</h1><StatusBadge status={order.status} /></div><p className="mt-2 text-sm text-muted-foreground">{order.id} · Created {order.createdAt}</p></div>{CHAT_ENABLED && conversation && <Button asChild variant="outline" className="w-fit rounded-lg"><Link to="/dashboard/$section" params={{ section: "messages" }} search={{ order: order.id }}><MessageSquareText />Open conversation</Link></Button>}</div>
    <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4"><SummaryItem icon={<Banknote />} label="Order price" value={order.price ? formatDZD(order.price) : "Awaiting quote"} /><SummaryItem icon={<CheckCircle2 />} label="Payment" value={order.paymentStatus} /><SummaryItem icon={<CalendarDays />} label="Deadline" value={order.deadline} /><SummaryItem icon={<Clock3 />} label="Appeals remaining" value={`${MAX_REVISION_APPEALS - order.appealsUsed} of ${MAX_REVISION_APPEALS}`} /></div>
    <div className="mt-6 grid items-start gap-6 xl:grid-cols-[minmax(0,1fr)_21rem]"><div className="min-w-0 space-y-6">
      <section className="surface-card p-5 sm:p-6"><div className="flex items-center justify-between"><h2 className="text-base font-bold">Project progress</h2><span className="text-xs font-semibold text-primary">{order.progress}%</span></div><div className="mt-4"><OrderProgress order={order} /></div><div className="mt-6 grid gap-5 border-t pt-5 sm:grid-cols-2"><InfoRow icon={<Languages />} label="Language pair" value={`${order.sourceLanguage} → ${order.targetLanguage}`} /><InfoRow icon={<FileText />} label="Translation domain" value={order.domain} /><InfoRow icon={<FileCheck2 />} label="Source documents" value={`${order.documents.length} file${order.documents.length === 1 ? "" : "s"}`} /><InfoRow icon={<RotateCcw />} label="Revision appeals" value={`${order.appealsUsed} used · ${MAX_REVISION_APPEALS - order.appealsUsed} remaining`} /></div>{order.instructions && <div className="mt-5 rounded-xl bg-secondary/60 p-4"><p className="text-xs font-bold uppercase tracking-wider text-muted-foreground">Client instructions</p><p className="mt-2 text-sm leading-6 text-muted-foreground">{order.instructions}</p></div>}</section>
      <OrderActions order={order} role={role} onSimpleUpdate={simpleUpdate} onOpenDispute={(reason) => { const result = openDispute(order.id, reason); if (!result.ok) return toast.error(result.message); toast.success("Dispute opened for Admin review"); }} onResolveDispute={(resolution) => { const result = resolveDispute(order.id, resolution); if (!result.ok) return toast.error(result.message); toast.success(resolution === "refund" ? "Refund approved" : "Translation approved and funds released"); }} />
      <section className="surface-card p-5 sm:p-6"><h2 className="text-base font-bold">Source documents</h2><div className="mt-4 grid gap-3 md:grid-cols-2">{order.documents.map((document) => <DocumentDownload key={document.name} document={document} orderId={order.id} />)}</div>{order.translatedDocuments.length > 0 && <div className="mt-6 border-t pt-5"><div className="flex items-center justify-between"><h2 className="text-base font-bold">Translated documents</h2><span className="text-xs text-muted-foreground">Ready for review</span></div><div className="mt-4 grid gap-3 md:grid-cols-2">{order.translatedDocuments.map((document) => <DocumentDownload key={document.name} document={document} orderId={order.id} translated />)}</div></div>}</section>
      {order.revisions.length > 0 && <section className="surface-card p-5 sm:p-6"><h2 className="text-base font-bold">Revision history</h2><div className="mt-4 space-y-4">{order.revisions.map((revision, index) => <div key={revision.id} className="rounded-xl border p-4"><div className="flex flex-wrap items-center justify-between gap-2"><p className="text-sm font-bold">Appeal {index + 1} · {revision.reason}</p><StatusBadge status={revision.status} /></div><p className="mt-2 text-xs text-muted-foreground">{revision.date}</p><p className="mt-3 text-sm leading-6 text-muted-foreground">{revision.comments || "No additional comments."}</p><div className="mt-3 flex flex-wrap gap-2">{revision.documents.map((name) => <span key={name} className="inline-flex items-center gap-1.5 rounded-lg bg-secondary px-2.5 py-1.5 text-xs"><FileText className="size-3.5" />{name}</span>)}</div></div>)}</div></section>}
      <section className="surface-card p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-base font-bold">Order timeline</h2>{role === "translator" && user?.id === order.translatorId && order.status === "In Progress" && order.progress < MAX_TRANSLATION_PROGRESS && <ProgressUpdater key={`${order.id}-${order.progress}`} order={order} onSave={(progress) => { const result = updateTranslatorProgress(order.id, progress); if (!result.ok) return toast.error(result.message); toast.success(result.message); }} />}</div><div className="mt-6 space-y-0">{[...order.timeline].reverse().map((event, index) => <div key={event.id} className="relative flex gap-4 pb-6 last:pb-0">{index !== order.timeline.length - 1 && <span className="absolute bottom-0 left-[7px] top-4 w-px bg-border" />}<span className={`relative mt-1.5 size-[15px] shrink-0 rounded-full border-4 border-background ${index === 0 ? "bg-primary ring-2 ring-primary/20" : "bg-border"}`} /><div><div className="flex flex-wrap items-center gap-x-3 gap-y-1"><p className="text-sm font-semibold">{event.label}</p><span className="text-[11px] text-muted-foreground">{event.date}</span></div><p className="mt-1 text-xs leading-5 text-muted-foreground">{event.detail}</p></div></div>)}</div></section>
    </div><aside className="space-y-5 xl:sticky xl:top-24">
      {translator && <section className="surface-card p-5"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Translator</p><div className="mt-4 flex items-center gap-3"><TranslatorAvatar translator={translator} size="md" /><div className="min-w-0"><div className="flex items-center gap-1.5">{role === "translator" ? <span className="truncate text-sm font-bold">{translator.name}</span> : role === "client" ? <Link to="/dashboard/client/translators/$translatorId" params={{ translatorId: translator.id }} search={{ orderId: order.id }} className="truncate text-sm font-bold hover:text-primary">{translator.name}</Link> : <AdminTranslatorProfileLink translatorId={translator.id} from="orders" orderId={order.id} className="truncate text-sm font-bold hover:text-primary">{translator.name}</AdminTranslatorProfileLink>}{translator.verification === "Verified" && <BadgeCheck className="size-4 shrink-0 text-primary" />}</div><p className="mt-1 truncate text-xs text-muted-foreground">{translator.type}</p></div></div>{role !== "translator" && <Button asChild variant="outline" size="sm" className="mt-4 w-full rounded-lg">{role === "client" ? <Link to="/dashboard/client/translators/$translatorId" params={{ translatorId: translator.id }} search={{ orderId: order.id }}>View profile<ArrowRight /></Link> : <AdminTranslatorProfileLink translatorId={translator.id} from="orders" orderId={order.id}>View profile<ArrowRight /></AdminTranslatorProfileLink>}</Button>}</section>}
      {client && <ClientDetails client={client} anonymous={role === "translator" && !canTranslatorViewClient(order.status)} />}
      {order.price > 0 && <section className="surface-card p-5"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Financial breakdown</p><div className="mt-4 space-y-3 text-sm"><div className="flex justify-between"><span className="text-muted-foreground">Order total</span><span className="font-semibold">{formatDZD(order.price)}</span></div><div className="flex justify-between"><span className="text-muted-foreground">Platform fee ({commissionRate}%)</span><span>{formatDZD(amounts.commission)}</span></div><div className="flex justify-between border-t pt-3"><span className="text-muted-foreground">Translator net</span><span className="font-bold text-success-foreground">{formatDZD(amounts.translatorNet)}</span></div></div><p className="mt-4 text-[11px] leading-5 text-muted-foreground">The platform fee and translator net are calculated from the platform commission rate.</p></section>}
      {order.disputeReason && <section className="rounded-xl border border-destructive/20 bg-destructive/10 p-4"><div className="flex gap-3"><AlertTriangle className="size-5 shrink-0 text-destructive" /><div><p className="text-sm font-bold text-destructive">Dispute under review</p><p className="mt-2 text-xs leading-5 text-muted-foreground">{order.disputeReason}</p></div></div></section>}
    </aside></div>
    {role === "client" && user?.id === order.clientId && order.status === "Completed" && order.translatedDocuments.length > 0 && <ClientReview order={order} review={translator?.reviews.find((item) => item.orderId === order.id)} />}
  </main></div>;
}

function ClientDetails({ client, anonymous }: { client: Client; anonymous: boolean }) {
  return <section className="surface-card p-5"><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">{anonymous ? "Anonymous client" : "Client"}</p><div className="mt-4 flex items-center gap-3"><span className="flex size-11 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{anonymous ? "AC" : client.name.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span><div><p className="text-sm font-bold">{anonymous ? "Identity hidden" : client.name}</p>{!anonymous && <p className="mt-1 text-xs text-muted-foreground">{client.company}</p>}</div></div>{anonymous ? <p className="mt-4 border-t pt-4 text-xs text-muted-foreground">Client details are shared after you accept the request.</p> : <div className="mt-4 border-t pt-4 text-xs text-muted-foreground"><p>{client.email}</p><p className="mt-2">{client.wilaya}, Algeria</p></div>}</section>;
}

function ClientReview({ order, review }: { order: Order; review?: Review }) {
  const { submitReview } = useApp();
  const [rating, setRating] = useState(0);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  if (review) {
    return <section className="surface-card mt-6 p-5 sm:p-6"><div className="flex flex-wrap items-center justify-between gap-3"><h2 className="text-base font-bold">Your translator rating</h2><span className="flex items-center gap-1 text-sm font-semibold"><Star className="size-4 fill-warning text-warning" />{review.rating} / 5</span></div>{review.text && <p className="mt-3 text-sm leading-6 text-muted-foreground">{review.text}</p>}</section>;
  }

  const sendReview = () => {
    const result = submitReview(order.id, rating, text);
    if (!result.ok) return setError(result.message);
    setError("");
    toast.success(result.message);
  };

  return <section className="surface-card mt-6 p-5 sm:p-6"><h2 className="text-base font-bold">Rate your translator</h2><p className="mt-1 text-xs text-muted-foreground">Your review is available now that the completed translation has been delivered.</p><div className="mt-4 flex gap-1" role="group" aria-label="Translator rating">{[1, 2, 3, 4, 5].map((value) => <Button key={value} type="button" variant="ghost" size="icon-sm" aria-label={`Rate ${value} stars`} aria-pressed={rating === value} onClick={() => setRating(value)}><Star className={value <= rating ? "fill-warning text-warning" : "text-muted-foreground"} /></Button>)}</div><Label htmlFor={`review-${order.id}`} className="field-label mt-4">Comment (optional)</Label><Textarea id={`review-${order.id}`} value={text} onChange={(event) => setText(event.target.value)} placeholder="Share a few words about your experience…" className="min-h-20" />{error && <p role="alert" className="mt-3 text-xs text-destructive">{error}</p>}<Button className="mt-4" onClick={sendReview} disabled={rating === 0}>Submit rating</Button></section>;
}

function OrderActions({ order, role, onSimpleUpdate, onOpenDispute, onResolveDispute }: { order: Order; role: "client" | "translator" | "admin"; onSimpleUpdate: (status: Order["status"], label: string, detail: string, progress?: number) => void; onOpenDispute: (reason: string) => void; onResolveDispute: (resolution: "release" | "refund") => void }) {
  const hasActions = (role === "translator" && ["Pending", "Accepted", "Paid", "In Progress", "Revision Requested"].includes(order.status)) || (role === "client" && ["Pending", "Awaiting Payment", "Submitted", "Under Review"].includes(order.status)) || (role === "admin" && order.status === "Disputed");
  if (!hasActions) return null;
  return <section className="surface-card border-primary/20 p-5 sm:p-6"><h2 className="text-base font-bold">Available actions</h2><p className="mt-1 text-xs text-muted-foreground">Actions update this order immediately across every dashboard.</p><div className="mt-5 flex flex-wrap gap-3">
    {role === "translator" && order.status === "Pending" && <><Button className="rounded-lg" onClick={() => onSimpleUpdate("Accepted", "Request accepted", "The translator accepted the project and can now send a quotation.")}><Check />Accept request</Button><ConfirmAction destructive trigger={<Button variant="outline" className="rounded-lg text-destructive"><XCircle />Reject request</Button>} title="Reject request" description="The client will see that you cannot take this project. This action updates the order status." onConfirm={() => onSimpleUpdate("Rejected", "Request rejected", "The translator declined this request.")} /></>}
    {role === "translator" && order.status === "Accepted" && <QuoteDialog order={order} />}
    {role === "translator" && order.status === "Paid" && <Button className="rounded-lg" onClick={() => onSimpleUpdate("In Progress", "Translation started", "Payment is confirmed and translation work has begun.", 10)}><FileCheck2 />Start translation</Button>}
    {role === "translator" && (order.status === "In Progress" || order.status === "Revision Requested") && <DeliveryDialog order={order} />}
    {role === "client" && order.status === "Pending" && <ConfirmAction destructive trigger={<Button variant="outline" className="rounded-lg text-destructive"><XCircle />Cancel request</Button>} title="Cancel request" description="Cancel this pending translation request? No payment has been taken." onConfirm={() => onSimpleUpdate("Cancelled", "Request cancelled", "The client cancelled the request before acceptance.")} />}
    {role === "client" && order.status === "Awaiting Payment" && <Button asChild className="rounded-lg"><Link to="/checkout/$orderId" params={{ orderId: order.id }}><Banknote />Review & pay {formatDZD(order.price)}</Link></Button>}
    {role === "client" && (order.status === "Submitted" || order.status === "Under Review") && <>{order.status === "Submitted" && <Button variant="outline" className="rounded-lg" onClick={() => onSimpleUpdate("Under Review", "Review started", "The client is reviewing the submitted documents.")}><FileText />Start review</Button>}<ConfirmAction trigger={<Button className="rounded-lg"><CheckCircle2 />Accept translation</Button>} title="Accept translation" description="Confirm that the delivered documents meet your requirements. This completes the order." onConfirm={() => onSimpleUpdate("Completed", "Translation accepted", "The client accepted the final delivery and completed the order.", 100)} />{canRequestRevision(order) ? <RevisionDialog order={order} /> : order.appealsUsed >= MAX_REVISION_APPEALS && <DisputeDialog onSubmit={onOpenDispute} />}</>}
    {role === "admin" && order.status === "Disputed" && <><ConfirmAction trigger={<Button className="rounded-lg"><CheckCircle2 />Release payment</Button>} title="Release payment" description="Accept the translation on the client's behalf, complete the order and release the simulated funds." onConfirm={() => onResolveDispute("release")} /><ConfirmAction destructive trigger={<Button variant="outline" className="rounded-lg text-destructive"><RotateCcw />Approve refund</Button>} title="Approve refund" description="Refund the full simulated order payment and cancel this order. This requires your explicit Admin decision." onConfirm={() => onResolveDispute("refund")} /></>}
  </div>{role === "client" && (order.status === "Submitted" || order.status === "Under Review") && <p className="mt-4 text-xs text-muted-foreground">Revision appeals: {order.appealsUsed} used, {MAX_REVISION_APPEALS - order.appealsUsed} remaining. Exhausting appeals never issues an automatic refund.</p>}</section>;
}

function QuoteDialog({ order }: { order: Order }) {
  const { updateOrder } = useApp();
  const [open, setOpen] = useState(false);
  const [price, setPrice] = useState(order.price || 5000);
  const [error, setError] = useState("");
  const submit = () => {
    if (price <= 0) return setError("Enter a quotation greater than zero.");
    const result = updateOrder(order.id, { status: "Awaiting Payment", price, paymentStatus: "Pending" }, "Quotation submitted", `The translator quoted ${formatDZD(price)}. Awaiting client payment.`);
    if (!result.ok) return toast.error(result.message);
    toast.success("Quotation sent to the client");
    setOpen(false);
  };
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="rounded-lg"><Banknote />Submit quotation</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Quote {order.id}</DialogTitle><DialogDescription>Set the full order price in Algerian dinars. The client will review it before payment.</DialogDescription></DialogHeader><div><Label htmlFor="quote-price" className="field-label">Total quotation (DA)</Label><Input id="quote-price" type="number" min="1" value={price} onChange={(event) => setPrice(Number(event.target.value))} className="h-11" />{error && <p className="mt-2 text-xs text-destructive">{error}</p>}</div><DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Send quotation<Send /></Button></DialogFooter></DialogContent></Dialog>;
}

function RevisionDialog({ order }: { order: Order }) {
  const { requestRevision } = useApp();
  const [open, setOpen] = useState(false);
  const [documents, setDocuments] = useState<string[]>([]);
  const [reason, setReason] = useState("");
  const [comments, setComments] = useState("");
  const [error, setError] = useState("");
  const submit = () => {
    const result = requestRevision(order.id, { documents, reason, comments });
    if (!result.ok) return setError(result.message);
    toast.success(result.message);
    setOpen(false);
    setDocuments([]); setReason(""); setComments(""); setError("");
  };
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline" className="rounded-lg"><RotateCcw />Request revision</Button></DialogTrigger><DialogContent className="max-h-[90vh] overflow-y-auto"><DialogHeader><DialogTitle>Request a revision</DialogTitle><DialogDescription>Select only the documents needing correction. Appeal {order.appealsUsed + 1} of {MAX_REVISION_APPEALS}.</DialogDescription></DialogHeader><div><Label className="field-label">Translated documents</Label><div className="space-y-2">{order.translatedDocuments.map((document) => <label key={document.name} className="flex cursor-pointer items-center gap-3 rounded-lg border p-3 text-sm"><Checkbox checked={documents.includes(document.name)} onCheckedChange={(checked) => setDocuments((current) => checked === true ? [...current, document.name] : current.filter((name) => name !== document.name))} /><span className="min-w-0 flex-1 truncate">{document.name}</span><span className="text-xs text-muted-foreground">{document.size}</span></label>)}</div></div><div><Label className="field-label">Reason</Label><Select value={reason} onValueChange={setReason}><SelectTrigger><SelectValue placeholder="Choose a reason" /></SelectTrigger><SelectContent>{REVISION_REASONS.map((item) => <SelectItem key={item} value={item}>{item}</SelectItem>)}</SelectContent></Select></div><div><Label htmlFor="revision-comments" className="field-label">Explain the corrections needed</Label><Textarea id="revision-comments" value={comments} onChange={(event) => setComments(event.target.value)} placeholder="Identify pages, passages or terminology that need attention…" className="min-h-24" /></div>{error && <p role="alert" className="text-xs font-medium text-destructive">{error}</p>}<DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Submit revision request</Button></DialogFooter></DialogContent></Dialog>;
}

function DeliveryDialog({ order }: { order: Order }) {
  const { submitDelivery } = useApp();
  const [open, setOpen] = useState(false);
  const [documents, setDocuments] = useState<MockDocument[]>(order.translatedDocuments);
  const [error, setError] = useState("");
  const submit = () => {
    if (!documents.length) return setError("Upload at least one translated document.");
    const result = submitDelivery(order.id, documents);
    if (!result.ok) return setError(result.message);
    toast.success(order.status === "Revision Requested" ? "Corrected translation resubmitted" : "Translation submitted for review");
    setOpen(false);
  };
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button className="rounded-lg"><UploadCloud />{order.status === "Revision Requested" ? "Upload corrected versions" : "Submit translation"}</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>{order.status === "Revision Requested" ? "Resubmit corrected translation" : "Deliver translated documents"}</DialogTitle><DialogDescription>Upload the final files. The client will be able to review, download, accept or request a revision.</DialogDescription></DialogHeader><label className="flex cursor-pointer flex-col items-center rounded-xl border border-dashed border-primary/30 bg-primary-soft/35 p-6 text-center"><UploadCloud className="size-6 text-primary" /><span className="mt-2 text-sm font-semibold">Choose translated files</span><span className="mt-1 text-xs text-muted-foreground">Multiple documents supported · Simulated upload</span><input type="file" multiple className="sr-only" onChange={(event) => { const uploaded = Array.from(event.target.files ?? []).map((file) => ({ name: file.name, size: `${Math.max(1, Math.round(file.size / 1024))} KB`, type: file.type || "application/octet-stream" })); setDocuments((current) => [...current, ...uploaded]); }} /></label>{documents.length > 0 && <div className="max-h-44 space-y-2 overflow-y-auto">{documents.map((document, index) => <div key={`${document.name}-${index}`} className="flex items-center gap-2 rounded-lg border p-2.5 text-xs"><FileText className="size-4 text-primary" /><span className="min-w-0 flex-1 truncate">{document.name}</span><span className="text-muted-foreground">{document.size}</span></div>)}</div>}{error && <p className="text-xs text-destructive">{error}</p>}<DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button onClick={submit}>Submit to client<Send /></Button></DialogFooter></DialogContent></Dialog>;
}

function ProgressUpdater({ order, onSave }: { order: Order; onSave: (progress: number) => void }) {
  const [progress, setProgress] = useState(order.progress);
  return <div className="flex w-full flex-wrap items-center gap-3 rounded-lg border p-3 sm:w-auto"><label htmlFor={`progress-${order.id}`} className="text-xs text-muted-foreground">Update progress</label><input id={`progress-${order.id}`} aria-label="Translation progress" type="range" min={order.progress} max={MAX_TRANSLATION_PROGRESS} step="5" value={progress} onChange={(event) => setProgress(Number(event.target.value))} className="min-w-20 flex-1 accent-primary" /><span className="w-9 text-xs font-bold">{progress}%</span><Button size="sm" variant="secondary" onClick={() => onSave(progress)}>Save</Button></div>;
}

function DisputeDialog({ onSubmit }: { onSubmit: (reason: string) => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const submit = () => {
    if (reason.trim().length < 10) return setError("Please explain the unresolved issue in at least 10 characters.");
    onSubmit(reason.trim()); setOpen(false);
  };
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline" className="rounded-lg text-destructive"><Flag />Open Admin dispute</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Request an Admin review</DialogTitle><DialogDescription>Both revision appeals have been used. No automatic refund will be issued; Admin will review the order and revision history.</DialogDescription></DialogHeader><Textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="Explain what remains unresolved after both revisions…" className="min-h-28" />{error && <p className="text-xs text-destructive">{error}</p>}<DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button variant="destructive" onClick={submit}>Open dispute</Button></DialogFooter></DialogContent></Dialog>;
}

function DocumentDownload({ document, orderId, translated = false }: { document: MockDocument; orderId: string; translated?: boolean }) {
  const [downloaded, setDownloaded] = useState(false);
  return <div className="flex items-center gap-3 rounded-xl border bg-background p-3"><span className={`flex size-9 shrink-0 items-center justify-center rounded-lg ${translated ? "bg-success-soft text-success-foreground" : "bg-primary-soft text-primary"}`}><FileText className="size-4" /></span><div className="min-w-0 flex-1"><p className="truncate text-sm font-medium">{document.name}</p><p className="mt-0.5 text-xs text-muted-foreground">{document.size}{downloaded ? " · Downloaded" : ""}</p></div>{document.url && <Button asChild variant="outline" size="sm"><a href={document.url} target="_blank" rel="noreferrer">Open file</a></Button>}<Button variant="ghost" size="icon-sm" aria-label={`Download ${document.name}`} onClick={() => { downloadMockDocument(document.name, orderId); setDownloaded(true); toast.success("Simulated document downloaded"); }}><Download /></Button></div>;
}

function SummaryItem({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="surface-card flex items-center gap-3 p-4"><span className="hidden size-9 shrink-0 items-center justify-center rounded-lg bg-primary-soft text-primary sm:flex [&>svg]:size-4">{icon}</span><div className="min-w-0"><p className="text-[11px] text-muted-foreground">{label}</p><p className="mt-1 truncate text-sm font-bold">{value}</p></div></div>;
}

function InfoRow({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return <div className="flex items-center gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-secondary text-primary [&>svg]:size-4">{icon}</span><div><p className="text-[11px] text-muted-foreground">{label}</p><p className="mt-1 text-sm font-semibold">{value}</p></div></div>;
}
