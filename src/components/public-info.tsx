import { Link } from "@tanstack/react-router";
import { ArrowRight, Award, BriefcaseBusiness, Check, Clock3, HeartHandshake, Languages, ShieldCheck } from "lucide-react";
import translatorImage from "@/assets/tanslator-img.jpg";
import { PublicLayout } from "@/components/public-layout";
import { SectionHeading } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { CHAT_ENABLED } from "@/lib/features";

export function BecomeTranslatorPage() {
  const differences = [
    {
      title: "Freelance translation",
      subtitle: "Non-official · For everyday and creative content",
      description:
        "A flexible service for content that does not need legal or administrative certification.",
      icon: BriefcaseBusiness,
      style: "border-primary/20 bg-primary-soft/20",
      examples: [
        "Articles and creative writing",
        "Marketing copy and websites",
        "CVs and personal, non-binding letters",
      ],
      accreditation: "No sworn-translator accreditation required.",
      price: "The translator sets rates; agree on a quote before work starts.",
      duration: "Agree on the delivery date with your client.",
    },
    {
      title: "Official certified translation",
      subtitle: "Sworn · For documents requiring official use",
      description:
        "For documents that need an authorized translator’s certification for formal submission.",
      icon: ShieldCheck,
      style: "border-foreground/15 bg-secondary/45",
      examples: [
        "Contracts and civil-status certificates",
        "Transcripts and administrative documents",
        "Court records, visa files and attestations",
      ],
      accreditation:
        "Requires sworn credentials, submitted for Admin review before a Verified badge appears.",
      price:
        "The translator quotes based on the document and certification requirements.",
      duration:
        "Confirm the timeframe with the translator; official requirements can affect delivery.",
    },
  ];

  return (
    <PublicLayout>
      <PageHero
        eyebrow="For language professionals"
        title="Build your translation business on Tarjamha"
        description="Show clients what makes your work exceptional, receive relevant requests and keep every project organized from quotation to payment."
        backgroundImage={translatorImage}
      />
      <section className="page-container py-16 lg:py-24">
        <SectionHeading
          eyebrow="A credible professional profile"
          title="Make your translation type clear from the start"
          description="Freelance and official certified translation serve different needs. Choose the path that matches your qualifications and the documents you handle."
        />
        <div className="mt-10 grid items-stretch gap-6 lg:grid-cols-2">
          {differences.map((item) => {
            const Icon = item.icon;
            return (
              <article
                key={item.title}
                className={`overflow-hidden rounded-2xl border ${item.style}`}
              >
                <div className="p-6 sm:p-8">
                  <div className="flex items-start gap-4">
                    <span className="flex size-12 shrink-0 items-center justify-center rounded-xl bg-background text-primary shadow-sm">
                      <Icon className="size-6" />
                    </span>
                    <div>
                      <h2 className="text-xl font-bold">{item.title}</h2>
                      <p className="mt-1 text-xs font-semibold text-muted-foreground">
                        {item.subtitle}
                      </p>
                    </div>
                  </div>
                  <p className="mt-5 text-sm leading-6 text-muted-foreground">
                    {item.description}
                  </p>
                  <div className="mt-6">
                    <h3 className="text-xs font-bold uppercase tracking-wide text-foreground">
                      Typical documents
                    </h3>
                    <ul className="mt-3 space-y-2.5">
                      {item.examples.map((example) => (
                        <li
                          key={example}
                          className="flex items-start gap-2.5 text-sm"
                        >
                          <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                          {example}
                        </li>
                      ))}
                    </ul>
                  </div>
                  <dl className="mt-6 space-y-3 border-t pt-5 text-sm">
                    <div className="grid gap-1 sm:grid-cols-[7.5rem_1fr] sm:gap-3">
                      <dt className="font-semibold">Accreditation</dt>
                      <dd className="text-muted-foreground">
                        {item.accreditation}
                      </dd>
                    </div>
                    <div className="grid gap-1 sm:grid-cols-[7.5rem_1fr] sm:gap-3">
                      <dt className="font-semibold">Price</dt>
                      <dd className="text-muted-foreground">{item.price}</dd>
                    </div>
                    <div className="grid gap-1 sm:grid-cols-[7.5rem_1fr] sm:gap-3">
                      <dt className="flex items-center gap-1.5 font-semibold">
                        <Clock3 className="size-4 text-primary" />
                        Delivery
                      </dt>
                      <dd className="text-muted-foreground">
                        {item.duration}
                      </dd>
                    </div>
                  </dl>
                </div>
              </article>
            );
          })}
        </div>
        <div className="mt-10 grid gap-8 lg:grid-cols-2">
          <div>
            <div className="mt-8 space-y-4">
              {[
                "Create a detailed biography and professional profile",
                "Select multiple specializations and language pairs",
                "Configure per-page, per-word and fixed-document rates",
                "Submit official credentials for Admin review when applicable",
                ...(CHAT_ENABLED
                  ? ["Manage orders, revisions, messages and earnings in one place"]
                  : ["Manage orders, revisions and earnings in one place"]),
              ].map((item) => (
                <div key={item} className="flex items-start gap-3 text-sm">
                  <span className="mt-0.5 flex size-5 shrink-0 items-center justify-center rounded-full bg-success-soft text-success-foreground">
                    <Check className="size-3" />
                  </span>
                  {item}
                </div>
              ))}
            </div>
            <Button
              asChild
              size="lg"
              className="mt-8 h-12 rounded-xl"
            >
              <Link to="/register" search={{ role: "translator" }}>
                Create translator profile
                <ArrowRight />
              </Link>
            </Button>
          </div>
          <div className="surface-card p-6 sm:p-8">
            <div className="flex items-center gap-4 border-b pb-6">
              <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
                <Award className="size-6" />
              </span>
              <div>
                <h3 className="font-bold">Verification built on trust</h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  Only Admin can approve certified status.
                </p>
              </div>
            </div>
            <div className="mt-6 space-y-5">
              {[
                ["1", "Complete your professional details"],
                ["2", "Upload sworn accreditation documents"],
                ["3", "Submit them for Admin review"],
                ["4", "Receive a Verified badge after approval"],
              ].map(([number, text]) => (
                <div key={number} className="flex items-center gap-3">
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-secondary text-xs font-bold text-primary">
                    {number}
                  </span>
                  <p className="text-sm font-medium">{text}</p>
                </div>
              ))}
            </div>
            <div className="mt-8 rounded-xl bg-primary-soft p-4 text-xs leading-6 text-primary">
              <strong>Freelance translators can join without sworn credentials.</strong>
              <br />
              Certification is only needed for official certified translation.
            </div>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}

export function AboutPage() {
  return <PublicLayout><PageHero eyebrow="About Tarjamha" title="Making professional translation more human and more accountable" description="We believe excellent translation comes from knowledgeable people, clear expectations and tools that make collaboration easier." /><section className="page-container py-16 lg:py-24"><div className="grid gap-12 lg:grid-cols-[1fr_.8fr]"><div><SectionHeading title="Built for work where every word matters" /><div className="mt-6 space-y-5 text-sm leading-7 text-muted-foreground"><p>A legal clause, a medical dosage or a single line in a company's annual report can carry real consequences. Tarjamha is designed to help clients find professionals with the right subject knowledge and give those professionals a focused place to do their best work.</p><p>Rooted in the Algerian market, the platform supports Arabic, French, English, Spanish and German across eight specialist domains. It brings profiles, orders, files, {CHAT_ENABLED ? "conversations, " : ""}revisions and financial records into a single transparent workflow.</p><p>This application is a frontend product prototype. Accounts, payments, uploads and administrative actions are simulated locally to demonstrate the intended experience.</p></div></div><div className="grid grid-cols-2 gap-4">{[["240+", "Language professionals"], ["8", "Specialist domains"], ["69", "Wilayas within reach"], ["2", "Revision appeals per order"]].map(([value, label]) => <div key={label} className="surface-card flex flex-col justify-center p-6"><p className="font-display text-3xl font-extrabold text-primary">{value}</p><p className="mt-2 text-xs leading-5 text-muted-foreground">{label}</p></div>)}</div></div><div className="mt-16 grid gap-5 md:grid-cols-3">{[[ShieldCheck, "Trust through clarity", "Verification, pricing and status information stay visible so everyone knows where they stand."], [HeartHandshake, "Better collaboration", CHAT_ENABLED ? "Order-specific conversations and structured revisions support professional, respectful working relationships." : "Structured order updates and revisions support professional, respectful working relationships."], [Languages, "Language with context", "Subject expertise and cultural understanding matter as much as fluency. Our profiles make both easier to find."]].map(([Icon, title, text]) => { const ValueIcon = Icon as typeof ShieldCheck; return <div key={title as string} className="rounded-2xl border bg-secondary/35 p-6"><ValueIcon className="size-6 text-primary" /><h3 className="mt-5 text-lg font-bold">{title as string}</h3><p className="mt-3 text-sm leading-6 text-muted-foreground">{text as string}</p></div>; })}</div><CtaBanner title="Let's get your words moving" text="Join as a client or build your professional translator profile today." actionLabel="Get started" actionTo="/login" /></section></PublicLayout>;
}

function PageHero({ eyebrow, title, description, backgroundImage }: { eyebrow: string; title: string; description: string; backgroundImage?: string }) {
  const hasBackgroundImage = Boolean(backgroundImage);
  return <section
    className={`border-b bg-primary-soft/45 ${hasBackgroundImage ? "bg-cover bg-center text-white" : ""}`}
    style={backgroundImage ? {
      backgroundImage: `linear-gradient(90deg, rgb(7 18 28 / 82%), rgb(7 18 28 / 64%)), url("${backgroundImage}")`,
      backgroundPosition: "center 55%",
    } : undefined}
  >
    <div className="page-container py-16 text-center lg:py-24">
      <p className={`text-xs font-bold uppercase tracking-[0.18em] ${hasBackgroundImage ? "text-white/85" : "text-primary"}`}>{eyebrow}</p>
      <h1 className="mx-auto mt-4 max-w-4xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">{title}</h1>
      <p className={`mx-auto mt-5 max-w-2xl text-base leading-7 ${hasBackgroundImage ? "text-white/85" : "text-muted-foreground"}`}>{description}</p>
    </div>
  </section>;
}

function CtaBanner({ title, text, actionLabel = "Explore translators", actionTo = "/find-translators" }: { title: string; text: string; actionLabel?: string; actionTo?: "/find-translators" | "/login" }) {
  return <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-2xl bg-primary-soft p-7 sm:flex-row sm:items-center"><div><h2 className="text-xl font-bold">{title}</h2><p className="mt-2 text-sm text-muted-foreground">{text}</p></div><Button asChild className="shrink-0 rounded-xl"><Link to={actionTo}>{actionLabel}<ArrowRight /></Link></Button></div>;
}
