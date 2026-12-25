import { useState } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowRight, BadgeCheck, Check, Download, Eye, FileText, Flag, Search, ShieldCheck, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard-layout";
import { PayoutTable } from "@/components/finances";
import { AdminTranslatorProfileLink, ConfirmAction, EmptyState, OrderTable, StatCard, StatusBadge, TranslatorAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useApp } from "@/context/AppContext";
import { formatDZD, splitOrderAmount } from "@/lib/order-utils";
import { canApproveCredentialSubmission, classifyCredentialDocument } from "@/lib/verification-documents";

export function AdminUsersPage({ view }: { view: "users" | "translators" | "clients" }) {
  const { translators, clients, orders } = useApp();
  const search = useSearch({ from: "/dashboard/$section" });
  const navigate = useNavigate({ from: "/dashboard/$section" });
  const query = (search.q ?? "").toLowerCase();
  const filteredTranslators = translators.filter((translator) => `${translator.name} ${translator.email} ${translator.wilaya}`.toLowerCase().includes(query));
  const filteredClients = clients.filter((client) => `${client.name} ${client.email} ${client.company}`.toLowerCase().includes(query));
  const title = view === "users" ? "User management" : view === "translators" ? "Translators" : "Clients";
  return <><DashboardPageHeader title={title} description={view === "users" ? "Browse every client and professional translator account." : view === "translators" ? "Review translator profiles, specializations and verification status." : "View client details, order activity and simulated spending."} /><div className="grid grid-cols-2 gap-4 md:grid-cols-4"><StatCard label="Total Users" value={clients.length + translators.length + 1} icon={<ShieldCheck className="size-5" />} /><StatCard label="Clients" value={clients.length} icon={<FileText className="size-5" />} tone="violet" /><StatCard label="Translators" value={translators.length} icon={<BadgeCheck className="size-5" />} tone="green" /><StatCard label="Verified" value={translators.filter((translator) => translator.verification === "Verified").length} icon={<Check className="size-5" />} /></div><div className="relative mb-5 mt-7 max-w-md"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={search.q ?? ""} onChange={(event) => void navigate({ to: ".", search: (previous) => ({ ...previous, q: event.target.value }) })} placeholder={`Search ${view}…`} className="h-10 rounded-lg bg-background pl-9" aria-label={`Search ${view}`} /></div>{view !== "clients" && <section className="surface-card overflow-hidden"><div className="border-b p-5"><h2 className="text-base font-bold">Translator accounts</h2></div><div className="overflow-x-auto"><table className="w-full min-w-[760px] text-left text-sm"><thead className="border-b bg-secondary/60 text-xs text-muted-foreground"><tr><th className="px-5 py-3.5">Translator</th><th className="px-5 py-3.5">Type</th><th className="px-5 py-3.5">Languages</th><th className="px-5 py-3.5">Location</th><th className="px-5 py-3.5">Verification</th><th className="px-5 py-3.5">Profile</th></tr></thead><tbody className="divide-y">{filteredTranslators.map((translator) => <tr key={translator.id}><td className="px-5 py-4"><div className="flex items-center gap-3"><AdminTranslatorProfileLink translatorId={translator.id} from={view} q={search.q} className="rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><TranslatorAvatar translator={translator} size="sm" /></AdminTranslatorProfileLink><div><AdminTranslatorProfileLink translatorId={translator.id} from={view} q={search.q} className="font-semibold hover:text-primary">{translator.name}</AdminTranslatorProfileLink><p className="mt-0.5 text-xs text-muted-foreground">{translator.email}</p></div></div></td><td className="px-5 py-4 text-xs">{translator.type}</td><td className="px-5 py-4 text-xs">{translator.languages[0] ? `${translator.languages[0].source} → ${translator.languages[0].target}` : "—"}</td><td className="px-5 py-4 text-xs">{translator.wilaya}</td><td className="px-5 py-4"><StatusBadge status={translator.verification} /></td><td className="px-5 py-4"><Button asChild variant="ghost" size="sm"><AdminTranslatorProfileLink translatorId={translator.id} from={view} q={search.q}>View<ArrowRight /></AdminTranslatorProfileLink></Button></td></tr>)}</tbody></table></div></section>}{view !== "translators" && <section className="mt-6 surface-card overflow-hidden"><div className="border-b p-5"><h2 className="text-base font-bold">Client accounts</h2></div><div className="overflow-x-auto"><table className="w-full min-w-[700px] text-left text-sm"><thead className="border-b bg-secondary/60 text-xs text-muted-foreground"><tr><th className="px-5 py-3.5">Client</th><th className="px-5 py-3.5">Company</th><th className="px-5 py-3.5">Wilaya</th><th className="px-5 py-3.5">Joined</th><th className="px-5 py-3.5">Orders</th><th className="px-5 py-3.5">Total quoted</th></tr></thead><tbody className="divide-y">{filteredClients.map((client) => { const own = orders.filter((order) => order.clientId === client.id); return <tr key={client.id}><td className="px-5 py-4"><p className="font-semibold">{client.name}</p><p className="mt-0.5 text-xs text-muted-foreground">{client.email}</p></td><td className="px-5 py-4 text-xs">{client.company}</td><td className="px-5 py-4 text-xs">{client.wilaya}</td><td className="px-5 py-4 text-xs text-muted-foreground">{client.joinedAt}</td><td className="px-5 py-4 font-semibold">{own.length}</td><td className="px-5 py-4 font-semibold">{formatDZD(own.reduce((sum, order) => sum + order.price, 0))}</td></tr>; })}</tbody></table></div></section>}</>;
}

export function VerificationManagementPage() {
  const { translators, reviewVerification } = useApp();
  const requests = translators.filter((translator) => translator.certificates.length > 0 || translator.verification !== "Not Submitted");
  return <>
    <DashboardPageHeader title="Verification requests" description="Review credentials and approve or reject official translator verification." />
    <div className="grid grid-cols-3 gap-4">
      <StatCard label="Pending Review" value={translators.filter((translator) => translator.verification === "Pending Review").length} icon={<FileText className="size-5" />} tone="amber" />
      <StatCard label="Verified" value={translators.filter((translator) => translator.verification === "Verified").length} icon={<BadgeCheck className="size-5" />} tone="green" />
      <StatCard label="Rejected" value={translators.filter((translator) => translator.verification === "Rejected").length} icon={<X className="size-5" />} />
    </div>
    <div className="mt-7 space-y-4">
      {requests.map((translator) => {
        const demoOnlySubmission = translator.certificates.length > 0 && translator.certificates.every((document) => classifyCredentialDocument(document) === "sample");
        const canApprove = canApproveCredentialSubmission(translator.certificates);
        return <article key={translator.id} className="surface-card p-5 sm:p-6">
          <div className="flex flex-col gap-5 lg:flex-row lg:items-start">
            <div className="flex min-w-0 flex-1 items-center gap-4">
              <AdminTranslatorProfileLink translatorId={translator.id} from="verifications" className="rounded-full focus-visible:outline focus-visible:outline-2 focus-visible:outline-primary"><TranslatorAvatar translator={translator} size="lg" /></AdminTranslatorProfileLink>
              <div>
                <div className="flex flex-wrap items-center gap-2"><AdminTranslatorProfileLink translatorId={translator.id} from="verifications" className="text-base font-bold hover:text-primary">{translator.name}</AdminTranslatorProfileLink><StatusBadge status={translator.verification} /></div>
                <p className="mt-1 text-xs text-muted-foreground">{translator.type} · {translator.wilaya}</p>
                <p className="mt-2 text-xs text-muted-foreground">{translator.experience} years experience · {translator.domains.join(", ")}</p>
              </div>
            </div>
            {translator.verification === "Pending Review" && <div className="flex shrink-0 gap-2">
              {!demoOnlySubmission && <ConfirmAction
                trigger={<Button className="rounded-lg" disabled={!canApprove}><Check />Approve</Button>}
                title="Approve verification"
                description={`Verify ${translator.name}'s credentials and display the Verified badge publicly?`}
                onConfirm={() => {
                  const result = reviewVerification(translator.id, "Verified");
                  if (!result.ok) toast.error(result.message);
                  else toast.success(`${translator.name} is now verified`);
                }}
              />}
              <RejectVerificationDialog translatorName={translator.name} onReject={(reason) => {
                const result = reviewVerification(translator.id, "Rejected", reason);
                if (!result.ok) toast.error(result.message);
                else toast.success("Verification rejected with feedback");
              }} />
            </div>}
          </div>
          <div className="mt-5 border-t pt-4">
            <p className="text-xs font-semibold text-muted-foreground">Submitted documents</p>
            <div className="mt-3 grid gap-2 md:grid-cols-2">
              {translator.certificates.length ? translator.certificates.map((document, index) => {
                const reviewState = classifyCredentialDocument(document);
                return <div key={`${document.name}-${index}`} className="flex items-center gap-3 rounded-lg border p-3">
                  <FileText className="size-4 text-primary" />
                  <div className="min-w-0 flex-1">
                    <p className="truncate text-xs font-medium">{document.name}</p>
                    <p className="text-[10px] text-muted-foreground">{document.size} · {reviewState === "sample" ? "Demonstration sample" : "Manual review required"}</p>
                  </div>
                  {document.url
                    ? <Button asChild variant="ghost" size="icon-sm"><a href={document.url} target="_blank" rel="noreferrer" aria-label={`Open ${document.name}`}><Download /></a></Button>
                    : <span className="text-[10px] text-destructive">File unavailable</span>}
                </div>;
              }) : <p className="text-xs text-muted-foreground">No documents submitted.</p>}
            </div>
            {demoOnlySubmission && <p role="note" className="mt-3 rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs text-warning-foreground">Demonstration document only. It is not a real credential and must not be used to verify this translator. Approval is unavailable until a reviewable supporting document is submitted.</p>}
            {!demoOnlySubmission && !canApprove && translator.certificates.length > 0 && <p role="note" className="mt-3 rounded-lg border border-warning/40 bg-warning/10 p-3 text-xs text-warning-foreground">The stored file is unavailable to review. Ask the translator to upload it again before approval.</p>}
            {translator.verificationNote && <p className="mt-3 rounded-lg bg-destructive/10 p-3 text-xs text-destructive">Rejection reason: {translator.verificationNote}</p>}
          </div>
        </article>;
      })}
    </div>
  </>;
}

function RejectVerificationDialog({ translatorName, onReject }: { translatorName: string; onReject: (reason: string) => void }) {
  const [open, setOpen] = useState(false);
  const [reason, setReason] = useState("");
  const [error, setError] = useState("");
  const submit = () => { if (reason.trim().length < 8) return setError("Provide a clear rejection reason."); onReject(reason.trim()); setOpen(false); };
  return <Dialog open={open} onOpenChange={setOpen}><DialogTrigger asChild><Button variant="outline" className="rounded-lg text-destructive"><X />Reject</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>Reject verification</DialogTitle><DialogDescription>Explain what {translatorName} needs to correct before resubmitting.</DialogDescription></DialogHeader><Textarea value={reason} onChange={(event) => setReason(event.target.value)} placeholder="e.g. The certification scan is unreadable. Please upload a clearer document." className="min-h-28" />{error && <p className="text-xs text-destructive">{error}</p>}<DialogFooter><Button variant="outline" onClick={() => setOpen(false)}>Cancel</Button><Button variant="destructive" onClick={submit}>Reject verification</Button></DialogFooter></DialogContent></Dialog>;
}

export function AdminPayoutsPage() {
  const { payouts } = useApp();
  return <><DashboardPageHeader title="Payout requests" description="Review and approve or reject simulated translator withdrawals." /><div className="grid grid-cols-3 gap-4"><StatCard label="Pending Requests" value={payouts.filter((payout) => payout.status === "Pending").length} icon={<FileText className="size-5" />} tone="amber" /><StatCard label="Pending Value" value={formatDZD(payouts.filter((payout) => payout.status === "Pending").reduce((sum, payout) => sum + payout.amount, 0))} icon={<FileText className="size-5" />} /><StatCard label="Approved Value" value={formatDZD(payouts.filter((payout) => payout.status === "Approved").reduce((sum, payout) => sum + payout.amount, 0))} icon={<Check className="size-5" />} tone="green" /></div><div className="mt-7"><PayoutTable payouts={payouts} admin /></div></>;
}

export function DisputeManagementPage() {
  const { orders, resolveDispute } = useApp();
  const disputes = orders.filter((order) => order.status === "Disputed");
  return <><DashboardPageHeader title="Disputes" description="Review unresolved orders after revision appeals. Refunds always require an Admin decision." />{disputes.length ? <div className="space-y-5">{disputes.map((order) => <article key={order.id} className="surface-card p-6"><div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between"><div><div className="flex items-center gap-3"><Flag className="size-5 text-destructive" /><h2 className="text-base font-bold">{order.title}</h2><StatusBadge status={order.status} /></div><p className="mt-2 text-xs text-muted-foreground">{order.id} · {order.appealsUsed} appeals used · {formatDZD(order.price)}</p></div><Button asChild variant="outline" size="sm"><Link to="/orders/$orderId" params={{ orderId: order.id }}><Eye />Inspect order</Link></Button></div><p className="mt-5 rounded-xl bg-destructive/10 p-4 text-sm leading-6 text-muted-foreground">{order.disputeReason}</p><div className="mt-5 flex flex-wrap gap-3"><ConfirmAction trigger={<Button>Release payment</Button>} title="Release payment" description="Complete this order and release the simulated funds to the translator." onConfirm={() => { const result = resolveDispute(order.id, "release"); if (!result.ok) return toast.error(result.message); toast.success("Dispute resolved and payment released"); }} /><ConfirmAction destructive trigger={<Button variant="outline" className="text-destructive">Approve refund</Button>} title="Approve refund" description="Refund the client and cancel this order. This is a simulated financial action." onConfirm={() => { const result = resolveDispute(order.id, "refund"); if (!result.ok) return toast.error(result.message); toast.success("Dispute resolved with a refund"); }} /></div></article>)}</div> : <EmptyState title="No open disputes" description="Orders requiring Admin review after revisions will appear here." />}</>;
}

export function AdminOrdersPanel() {
  return null;
}
