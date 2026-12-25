import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  Check,
  CheckCircle2,
  Clock3,
  FileCheck2,
  FileText,
  Languages,
  MessageSquareText,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UploadCloud,
  Users,
  WalletCards,
} from "lucide-react";
import { PublicLayout } from "@/components/public-layout";
import { Rating, SectionHeading, TranslatorAvatar, TranslatorCard } from "@/components/shared";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { CHAT_ENABLED } from "@/lib/features";

export function LandingPage() {
  const { translators } = useApp();
  const featured = ["t1", "t3", "t2"].map((id) => translators.find((translator) => translator.id === id)).filter((translator) => translator !== undefined);
  return (
    <PublicLayout>
      <section className="relative overflow-hidden border-b bg-background">
        <div className="pointer-events-none absolute inset-y-0 right-0 hidden w-1/2 bg-primary-soft/45 lg:block" />
        <div className="page-container relative grid items-center gap-12 py-16 lg:grid-cols-[1.04fr_.96fr] lg:py-24">
          <div className="max-w-2xl">
            <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-primary/15 bg-primary-soft px-3 py-1.5 text-xs font-semibold text-primary"><span className="size-1.5 rounded-full bg-primary" />Algeria's professional translation marketplace</div>
            <h1 className="font-display text-[2.75rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-foreground sm:text-6xl">Professional Translation, <span className="text-primary">Made Simple.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">Connect with verified translators, manage your documents, and get accurate translations with confidence.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="outline" className="h-12 rounded-xl px-6 text-sm"><Link to="/become-translator">Become a Translator</Link></Button>
            </div>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs font-medium text-muted-foreground">
              <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-success" />Verified professionals</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-success" />Secure document handling</span>
              <span className="flex items-center gap-2"><CheckCircle2 className="size-4 text-success" />Transparent pricing</span>
            </div>
          </div>
          <TranslationVisual />
        </div>
      </section>

      <section className="border-b bg-secondary/30">
        <div className="page-container grid grid-cols-2 divide-x divide-y py-2 sm:grid-cols-4 sm:divide-y-0">
          {[["240+", "Language experts"], ["1,800+", "Projects delivered"], ["4.9/5", "Average rating"], ["98%", "On-time delivery"]].map(([value, label]) => <div key={label} className="px-4 py-7 text-center"><p className="font-display text-2xl font-extrabold text-foreground">{value}</p><p className="mt-1 text-xs text-muted-foreground">{label}</p></div>)}
        </div>
      </section>

      <section id="how-it-works" className="page-container py-20 lg:py-24">
        <SectionHeading align="center" eyebrow="A simpler workflow" title="From document to delivery, without the friction" description="A clear, guided process keeps you informed and your project moving forward." />
        <div className="relative mt-12 grid gap-6 md:grid-cols-3">
          <div className="absolute left-[17%] right-[17%] top-10 hidden border-t border-dashed border-primary/25 md:block" />
          <Step number="01" icon={<Search />} title="Find your expert" text="Search verified translators by language, specialty, location, rating and price." />
          <Step number="02" icon={<UploadCloud />} title="Share your project" text="Upload documents, set your deadline and receive a clear, tailored quotation." />
          <Step number="03" icon={<FileCheck2 />} title="Review and approve" text={CHAT_ENABLED ? "Track progress, chat with your translator and approve the final delivery." : "Track progress and approve the final delivery."} />
        </div>
      </section>

      <section className="page-container py-20 lg:py-24">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between"><SectionHeading eyebrow="Trusted professionals" title="Meet our featured translators" description="Experienced, responsive and rated by clients like you." /><Button asChild variant="ghost" className="w-fit text-primary"><Link to="/find-translators">View all translators<ArrowRight /></Link></Button></div>
        <div className="mt-10 grid gap-5 md:grid-cols-2 lg:grid-cols-3">{featured.map((translator) => <TranslatorCard key={translator.id} translator={translator} showProfileButton={false} />)}</div>
      </section>

      <section className="border-y bg-primary-soft/45 py-20 lg:py-24">
        <div className="page-container grid items-center gap-12 lg:grid-cols-2">
          <div><SectionHeading eyebrow="Why Tarjamha" title="Confidence in every word" description="We make professional translation more transparent, more manageable and more dependable for everyone involved." /><div className="mt-8 grid gap-5 sm:grid-cols-2"><Benefit icon={<ShieldCheck />} title="Verified expertise" text="Credentials and official certifications are reviewed by our team." />{CHAT_ENABLED && <Benefit icon={<MessageSquareText />} title="Direct collaboration" text="Keep instructions, files and conversations attached to your order." />}<Benefit icon={<Clock3 />} title="Clear deadlines" text="Follow progress and milestones from request to final delivery." /><Benefit icon={<WalletCards />} title="Fair, visible pricing" text="Review quotations and payment details before you commit." /></div></div>
          <div className="surface-card mx-auto w-full max-w-lg p-6 sm:p-8">
            <div className="flex items-center justify-between"><div><p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Project snapshot</p><h3 className="mt-2 text-lg font-bold">Legal document translation</h3></div><span className="rounded-full bg-success-soft px-3 py-1 text-xs font-semibold text-success-foreground">On track</span></div>
            <div className="mt-7 rounded-xl border bg-secondary/45 p-4"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-background text-primary shadow-sm"><FileText className="size-5" /></span><div><p className="text-sm font-semibold">Commercial-agreement.pdf</p><p className="mt-1 text-xs text-muted-foreground">French → English · 12 pages</p></div></div></div>
            <div className="mt-7 space-y-5">{[["Request & quotation", "Completed"], ["Payment confirmed", "Completed"], ["Translation in progress", "65%"], ["Quality review & delivery", "Up next"]].map(([label, value], index) => <div key={label} className="flex items-center gap-3"><span className={`flex size-7 items-center justify-center rounded-full text-xs font-bold ${index < 2 ? "bg-success-soft text-success-foreground" : index === 2 ? "bg-primary text-primary-foreground" : "bg-secondary text-muted-foreground"}`}>{index < 2 ? <Check className="size-4" /> : index + 1}</span><span className="flex-1 text-sm font-medium">{label}</span><span className="text-xs text-muted-foreground">{value}</span></div>)}</div>
            <div className="mt-7 rounded-xl bg-primary-soft p-4"><div className="flex items-center gap-3"><ShieldCheck className="size-5 text-primary" /><p className="text-xs leading-5 text-primary"><strong>Revision protection included.</strong><br />Request corrections directly from your order.</p></div></div>
          </div>
        </div>
      </section>

      <section className="page-container py-20 lg:py-24">
        <div className="grid items-center gap-10 lg:grid-cols-[.9fr_1.1fr]">
          <div><SectionHeading eyebrow="For language professionals" title="Your expertise deserves a better platform" description="Build a credible profile, receive relevant requests and manage your translation business in one place." /><Button asChild size="lg" className="mt-8 h-12 rounded-xl"><Link to="/become-translator">Join as a translator<ArrowRight /></Link></Button></div>
          <div className="grid gap-4 sm:grid-cols-2">{[[Award, "Build your reputation", "A verified professional profile, specialisms and genuine client reviews."], [Users, "Receive relevant work", "Requests matched to your language pairs, domains and availability."], [WalletCards, "Track your earnings", "Clear payment status, commission details and withdrawal history."], [Sparkles, "Work with less admin", "Orders, files, messages and deadlines in one focused workspace."]].map(([Icon, title, text]) => { const BenefitIcon = Icon as typeof Award; return <div key={title as string} className="rounded-xl border bg-background p-5"><BenefitIcon className="size-5 text-primary" /><h3 className="mt-4 text-sm font-bold">{title as string}</h3><p className="mt-2 text-xs leading-5 text-muted-foreground">{text as string}</p></div>; })}</div>
        </div>
      </section>

      <section className="border-y bg-secondary/35 py-20 lg:py-24">
        <div className="page-container"><SectionHeading align="center" eyebrow="Client stories" title="Trusted when accuracy matters" description="Realistic experiences from teams and individuals across Algeria." /><div className="mt-10 grid gap-5 md:grid-cols-3">{[
          ["“The legal terminology was flawless, and I always knew exactly where the project stood. It felt like working with an extension of our own team.”", "Amine Benali", "Managing Director, Nexa Conseil", "AB"],
          ["“Finding a medical translator with the right background used to take days. On Tarjamha, we had a qualified expert and clear quote the same afternoon.”", "Dr. Lina Haddad", "Operations Lead, MedLab", "LH"],
          ["“Our technical manuals arrived on time, perfectly formatted and consistent across every language. The revision process was exceptionally simple.”", "Yacine Merabet", "Project Manager, Atlas Engineering", "YM"],
        ].map(([quote, name, role, initials]) => <figure key={name} className="surface-card flex flex-col p-6"><div className="flex gap-1 text-warning">{[1,2,3,4,5].map((star) => <Star key={star} className="size-4 fill-warning" />)}</div><blockquote className="mt-5 flex-1 text-sm leading-7 text-foreground">{quote}</blockquote><figcaption className="mt-6 flex items-center gap-3 border-t pt-5"><span className="flex size-10 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{initials}</span><div><p className="text-sm font-bold">{name}</p><p className="mt-0.5 text-xs text-muted-foreground">{role}</p></div></figcaption></figure>)}</div></div>
      </section>

      <section className="page-container grid gap-10 py-20 lg:grid-cols-[.8fr_1.2fr] lg:py-24">
        <SectionHeading eyebrow="Common questions" title="Everything you need to know" description="A few helpful answers before you start your first translation project." />
        <Accordion type="single" collapsible className="rounded-2xl border bg-background px-6 shadow-soft">
          {[
            ["How are translators verified?", "Translators can submit official certification, professional identification and supporting documents. Our admin team reviews these before displaying a Verified badge. Freelance translators without official certification can still offer services with a clear profile status."],
            ["How much does a translation cost?", "Each translator sets their own page, word or fixed-document rates. After reviewing your files and deadline, the translator sends a tailored quotation. You see the full price before choosing a simulated payment method in this prototype."],
            ["Which languages and subjects are available?", "The marketplace covers Arabic, French, English, Spanish and German across legal, medical, academic, technical, business, financial, literary and general translation."],
            ["What happens if my translation needs changes?", "You can select the affected documents, explain the issue and request up to two revisions per order. If the appeals are exhausted and a disagreement remains, an administrator can review the dispute; no automatic refund is issued."],
            ["Are payments real in this prototype?", "No. CIB, Edahabia and bank transfer checkouts are simulated for demonstration only. No banking details are collected and no real funds move."],
          ].map(([question, answer], index) => <AccordionItem key={question} value={`item-${index}`} className={index === 4 ? "border-b-0" : ""}><AccordionTrigger className="py-5 text-sm font-semibold hover:text-primary hover:no-underline">{question}</AccordionTrigger><AccordionContent className="pb-5 text-sm leading-6 text-muted-foreground">{answer}</AccordionContent></AccordionItem>)}
        </Accordion>
      </section>

      <section className="page-container pb-20 lg:pb-24"><div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12 lg:py-16"><div className="absolute -right-16 -top-20 size-64 rounded-full border-[45px] border-primary-foreground/5" /><div className="absolute -bottom-28 -left-20 size-72 rounded-full border-[50px] border-primary-foreground/5" /><div className="relative mx-auto max-w-2xl"><Languages className="mx-auto size-8 opacity-90" /><h2 className="mt-5 font-display text-3xl font-extrabold sm:text-4xl">Ready to make every word count?</h2><p className="mt-4 text-sm leading-6 text-primary-foreground/80 sm:text-base">Find the right professional, share your documents and get your project moving today.</p><div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row"><Button asChild size="lg" variant="secondary" className="h-12 rounded-xl bg-background text-primary hover:bg-background/90"><Link to="/find-translators">Find a Translator<ArrowRight /></Link></Button><Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><Link to="/register">Create free account</Link></Button></div></div></div></section>
    </PublicLayout>
  );
}

function Step({ number, icon, title, text }: { number: string; icon: React.ReactNode; title: string; text: string }) {
  return <div className="relative rounded-2xl border bg-background p-6 text-center shadow-soft"><span className="relative mx-auto flex size-20 items-center justify-center rounded-2xl border-8 border-background bg-primary-soft text-primary [&>svg]:size-6">{icon}</span><span className="absolute right-5 top-4 font-display text-xs font-bold text-primary/45">{number}</span><h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></div>;
}

function Benefit({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return <div className="flex gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background text-primary shadow-sm [&>svg]:size-4">{icon}</span><div><h3 className="text-sm font-bold">{title}</h3><p className="mt-1.5 text-xs leading-5 text-muted-foreground">{text}</p></div></div>;
}

function TranslationVisual() {
  const { translators } = useApp();
  const translator = translators[0];
  return (
    <div className="relative mx-auto w-full max-w-[32rem] lg:mr-0">
      <div className="absolute inset-8 rounded-[3rem] bg-primary/10 blur-3xl" />
      <div className="surface-card relative overflow-hidden p-5 shadow-lift sm:p-7">
        <div className="flex items-center justify-between border-b pb-5"><div className="flex items-center gap-3"><span className="flex size-10 items-center justify-center rounded-xl bg-primary-soft text-primary"><FileCheck2 className="size-5" /></span><div><p className="text-sm font-bold">Certified translation</p><p className="mt-0.5 text-xs text-muted-foreground">Order #TR-2401</p></div></div><span className="rounded-full bg-success-soft px-2.5 py-1 text-[10px] font-bold text-success-foreground">IN PROGRESS</span></div>
        <div className="mt-5 grid grid-cols-[1fr_auto_1fr] items-center gap-3 rounded-xl bg-secondary/60 p-4"><div><p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Source</p><p className="mt-1 text-sm font-bold">French</p></div><span className="flex size-8 items-center justify-center rounded-full bg-background text-primary shadow-sm"><ArrowRight className="size-4" /></span><div className="text-right"><p className="text-[10px] font-semibold uppercase tracking-wider text-muted-foreground">Target</p><p className="mt-1 text-sm font-bold">English</p></div></div>
        <div className="mt-5 space-y-3 rounded-xl border p-4"><div className="flex items-center gap-2 border-b pb-3"><FileText className="size-4 text-muted-foreground" /><span className="text-xs font-semibold">Commercial agreement</span><span className="ml-auto text-[10px] text-muted-foreground">12 pages</span></div>{["Accurate legal terminology", "Original formatting retained", "Certification included"].map((item) => <div key={item} className="flex items-center gap-2 text-xs text-muted-foreground"><CheckCircle2 className="size-4 text-success" />{item}</div>)}</div>
        <div className="mt-5"><div className="mb-2 flex items-center justify-between text-xs"><span className="font-medium text-muted-foreground">Translation progress</span><span className="font-bold text-primary">65%</span></div><div className="h-2 overflow-hidden rounded-full bg-secondary"><div className="h-full w-[65%] rounded-full bg-primary" /></div></div>
        <div className="mt-5 flex items-center justify-between border-t pt-5"><div className="flex items-center gap-2">{translator && <TranslatorAvatar translator={translator} size="sm" eager />}<div><p className="text-xs font-bold">Sarah Bensalem</p>{translator && <Rating value={translator.rating} compact />}</div></div><span className="flex items-center gap-1 text-[10px] font-semibold text-success-foreground"><ShieldCheck className="size-4" />Verified expert</span></div>
      </div>
      <div className="surface-card absolute -right-3 top-16 hidden items-center gap-2 rounded-xl px-3 py-2.5 shadow-lift sm:flex lg:-right-8"><span className="flex size-8 items-center justify-center rounded-lg bg-success-soft text-success-foreground"><Clock3 className="size-4" /></span><div><p className="text-[10px] text-muted-foreground">Delivery</p><p className="text-xs font-bold">Right on schedule</p></div></div>
      <div className="surface-card absolute -bottom-5 -left-3 hidden items-center gap-2 rounded-xl px-3 py-2.5 shadow-lift sm:flex lg:-left-8"><span className="flex size-8 items-center justify-center rounded-lg bg-primary-soft text-primary"><ShieldCheck className="size-4" /></span><div><p className="text-[10px] text-muted-foreground">Quality promise</p><p className="text-xs font-bold">2 revisions included</p></div></div>
    </div>
  );
}
