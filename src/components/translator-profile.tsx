import { Link } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, BadgeCheck, BriefcaseBusiness, Clock3, FileText, Languages, Mail, MapPin, Phone, ShieldCheck } from "lucide-react";
import { PublicLayout } from "@/components/public-layout";
import { Rating, StatusBadge, TranslatorAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { formatDZD, hasVerifiedOfficialCertification } from "@/lib/order-utils";

type DashboardRole = "client" | "admin";
type AdminSection = "overview" | "users" | "translators" | "clients" | "verifications" | "orders" | "payouts" | "transactions" | "disputes" | "reports";

export function TranslatorProfilePage({
  translatorId,
  dashboardRole,
  adminReturnSection = "translators",
  adminReturnSearch,
  adminOrderId,
  backOrderId,
}: {
  translatorId: string;
  dashboardRole?: DashboardRole;
  adminReturnSection?: AdminSection;
  adminReturnSearch?: { q?: string; status?: string };
  adminOrderId?: string;
  backOrderId?: string;
}) {
  const { user, translators } = useApp();
  const translator = translators.find((item) => item.id === translatorId);

  if (dashboardRole && !user) {
    return <p className="py-12 text-center text-sm text-muted-foreground">Loading your workspace…</p>;
  }

  if (dashboardRole && user?.role !== dashboardRole) {
    return (
      <section className="surface-card p-6 sm:p-8">
        <h1 className="text-xl font-bold">This profile is not available for your account</h1>
        <Button asChild className="mt-5">
          <Link to="/dashboard">Return to dashboard</Link>
        </Button>
      </section>
    );
  }

  const backLink = dashboardRole === "client" && backOrderId ? (
    <Link to="/orders/$orderId" params={{ orderId: backOrderId }}><ArrowLeft />Back to order</Link>
  ) : dashboardRole === "client" ? (
    <Link to="/dashboard/$section" params={{ section: "find" }}><ArrowLeft />Back to translators</Link>
  ) : dashboardRole === "admin" ? (
    adminOrderId
      ? <Link to="/orders/$orderId" params={{ orderId: adminOrderId }}><ArrowLeft />Back to order</Link>
      : adminReturnSection === "overview"
        ? <Link to="/dashboard"><ArrowLeft />Back to overview</Link>
        : adminReturnSearch
          ? <Link to="/dashboard/$section" params={{ section: adminReturnSection }} search={adminReturnSearch}><ArrowLeft />Back to {adminReturnSection}</Link>
          : <Link to="/dashboard/$section" params={{ section: adminReturnSection }}><ArrowLeft />Back to {adminReturnSection}</Link>
  ) : (
    <Link to="/find-translators"><ArrowLeft />Back to translators</Link>
  );

  if (!translator) {
    const notFound = (
      <section className="surface-card p-6 sm:p-8">
        <h1 className="text-2xl font-bold">Translator not found</h1>
        <Button asChild className="mt-5">{backLink}</Button>
      </section>
    );
    return dashboardRole ? notFound : <PublicLayout><div className="page-container py-20">{notFound}</div></PublicLayout>;
  }

  const profile = (
    <>
      <div className={dashboardRole ? "mb-5" : "border-b bg-primary-soft/35"}>
        <div className={dashboardRole ? "" : "page-container py-5"}>
          <Button asChild variant="ghost" size="sm" className="-ml-2 text-muted-foreground">
            {backLink}
          </Button>
        </div>
      </div>
      <div className={dashboardRole ? "grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_20rem]" : "page-container grid items-start gap-8 py-10 lg:grid-cols-[minmax(0,1fr)_21rem] lg:py-14"}>
        <main className="min-w-0">
          <section className="surface-card p-6 sm:p-8">
            <div className="flex flex-col gap-6 sm:flex-row">
              <TranslatorAvatar translator={translator} size="xl" eager />
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-3xl font-extrabold">{translator.name}</h1>
                  {hasVerifiedOfficialCertification(translator) && <BadgeCheck className="size-6 fill-primary text-primary-foreground" aria-label="Officially certified translator" />}
                </div>
                <p className="mt-2 text-sm text-muted-foreground">{translator.type}</p>
                <div className="mt-3 flex flex-wrap items-center gap-x-5 gap-y-2">
                  <Rating value={translator.rating} />
                  <span className="flex items-center gap-1.5 text-sm text-muted-foreground"><MapPin className="size-4" />{translator.city}, {translator.wilaya}</span>
                </div>
              </div>
            </div>
            <div className="mt-7 grid grid-cols-3 divide-x rounded-xl border bg-secondary/40 py-5 text-center">
              <div><p className="font-display text-xl font-extrabold">{translator.experience} years</p><p className="mt-1 text-xs text-muted-foreground">Experience</p></div>
              <div><p className="font-display text-xl font-extrabold">{translator.completedOrders}</p><p className="mt-1 text-xs text-muted-foreground">Orders completed</p></div>
              <div><p className="font-display text-xl font-extrabold">{translator.reviewCount}</p><p className="mt-1 text-xs text-muted-foreground">Ratings</p></div>
            </div>
          </section>
          <section className="surface-card mt-6 p-6 sm:p-8">
            <h2 className="text-lg font-bold">About {translator.firstName}</h2>
            <p className="mt-4 text-sm leading-7 text-muted-foreground">{translator.bio}</p>
            <div className="mt-7 grid gap-6 sm:grid-cols-2">
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold"><Languages className="size-4 text-primary" />Language pairs</h3>
                <div className="mt-3 space-y-2">
                  {translator.languages.map((pair) => <div key={`${pair.source}-${pair.target}`} className="flex items-center justify-between rounded-lg bg-secondary/60 px-3 py-2.5 text-sm"><span>{pair.source}</span><ArrowRight className="size-3.5 text-muted-foreground" /><span>{pair.target}</span></div>)}
                </div>
              </div>
              <div>
                <h3 className="flex items-center gap-2 text-sm font-bold"><BriefcaseBusiness className="size-4 text-primary" />Specializations</h3>
                <div className="mt-3 flex flex-wrap gap-2">{translator.domains.map((domain) => <span key={domain} className="rounded-lg border bg-background px-3 py-2 text-xs font-medium">{domain}</span>)}</div>
              </div>
            </div>
          </section>
          <section className="surface-card mt-6 p-6 sm:p-8">
            <h2 className="flex items-center gap-2 text-lg font-bold"><FileText className="size-5 text-primary" />Certifications</h2>
            {translator.certificates.length ? (
              <ul className="mt-4 space-y-3">
                {translator.certificates.map((certificate) => (
                  <li key={certificate.name} className="flex flex-wrap items-center justify-between gap-2 rounded-lg bg-secondary/60 px-4 py-3 text-sm">
                    {certificate.url ? <a href={certificate.url} target="_blank" rel="noreferrer" className="font-medium text-primary underline-offset-4 hover:underline">{certificate.name}</a> : <span className="font-medium">{certificate.name}</span>}
                    <span className="text-xs text-muted-foreground">{certificate.size}{certificate.demoOnly ? " · Demo document" : ""}</span>
                  </li>
                ))}
              </ul>
            ) : <p className="mt-3 text-sm text-muted-foreground">No certifications are listed.</p>}
          </section>
        </main>
        <aside className="surface-card p-6 lg:sticky lg:top-24">
          <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Pricing</p>
          <p className="mt-3 font-display text-3xl font-extrabold">{formatDZD(translator.startingPrice)}<span className="font-sans text-sm font-normal text-muted-foreground"> / page</span></p>
          <p className="mt-2 text-xs leading-5 text-muted-foreground">Final pricing depends on document length, complexity and deadline.</p>
          <div className="mt-6 space-y-3 border-y py-5 text-sm">
            <div className="flex justify-between"><span className="text-muted-foreground">Per word</span><span className="font-semibold">{formatDZD(translator.pricePerWord)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Fixed document from</span><span className="font-semibold">{formatDZD(translator.fixedPrice)}</span></div>
            <div className="flex justify-between"><span className="text-muted-foreground">Custom quotation</span><span className="font-semibold">{translator.customQuote ? "Available" : "Unavailable"}</span></div>
          </div>
          <div className="my-5 space-y-3 text-xs text-muted-foreground">
            <p className="flex items-center gap-2"><Clock3 className="size-4 text-primary" />Deadline agreed before payment</p>
            <p className="flex items-center gap-2"><ShieldCheck className="size-4 text-primary" />Two revision appeals included</p>
            <p className="flex items-center gap-2"><FileText className="size-4 text-primary" />Multiple documents supported</p>
          </div>
          {dashboardRole !== "admin" && <><Button asChild size="lg" className="h-12 w-full rounded-xl">{dashboardRole === "client" ? <Link to="/dashboard/$section" params={{ section: "translation-request" }} search={{ translatorId: translator.id }}>Request Translation<ArrowRight /></Link> : <Link to="/request/$translatorId" params={{ translatorId: translator.id }}>Request Translation<ArrowRight /></Link>}</Button><p className="mt-3 text-center text-[11px] leading-5 text-muted-foreground">You can review the translator&apos;s quotation before any simulated payment.</p></>}
        </aside>
      </div>
    </>
  );

  return dashboardRole ? profile : <PublicLayout>{profile}</PublicLayout>;
}
