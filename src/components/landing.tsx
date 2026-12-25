import { Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Award,
  Clock3,
  FileCheck2,
  Search,
  ShieldCheck,
  Sparkles,
  Star,
  UploadCloud,
  Users,
  WalletCards,
} from "lucide-react";
import { PublicLayout } from "@/components/public-layout";
import { SectionHeading, TranslatorCard } from "@/components/shared";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";
import { CHAT_ENABLED } from "@/lib/features";
import heroImage from "@/assets/hero-img.png";
import whyImage from "@/assets/why-img.png";

export function LandingPage() {
  const { translators } = useApp();
  const featured = ["t1", "t3", "t2"].map((id) => translators.find((translator) => translator.id === id)).filter((translator) => translator !== undefined);
  const users = [["Looking for a Translator?", "Find the right expert for your needs"], ["Are you a translator?", "Join us and grow your business"]];
  
  return (
    <PublicLayout>
      <section className="relative overflow-hidden border-b bg-background">
        <div className="page-container relative grid items-center gap-12 py-16 lg:grid-cols-[1.04fr_.96fr] lg:py-24">
          <div className="max-w-2xl">
            <h1 className="font-display text-[2.75rem] font-extrabold leading-[1.08] tracking-[-0.045em] text-foreground sm:text-6xl">Professional Translation, <span className="text-primary">Made Simple.</span></h1>
            <p className="mt-6 max-w-xl text-lg leading-8 text-muted-foreground">Connect with verified translators, manage your documents, and get accurate translations with confidence.</p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Button asChild size="lg" variant="outline" className="h-12 rounded-xl px-6 text-sm">
                <Link to="/register">Join Now</Link>
              </Button>
            </div>
          </div>
          <div className="relative hidden lg:block"><img src={heroImage} alt="Illustration of a translator working on a laptop" className="mx-auto w-full max-w-lg" /></div>
        </div>
      </section>

      <section className="border-b bg-secondary/30">
        <div className="page-container grid grid-cols-2 divide-x divide-y py-2 sm:divide-y-0">
          {users.map(([value, label]) => 
          <div key={label} className="px-4 py-7 text-center">
            <p className="font-display text-2xl font-extrabold text-foreground">{value}</p>
            <p className="mt-1 text-sm text-muted-foreground">{label}</p>
          </div>)}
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
          <div className="relative"><img src={whyImage} alt="Illustration of a translator working on a laptop" className="mx-auto w-full max-w-lg" /></div>
          <div>
            <SectionHeading eyebrow="Why Tarjamha" title="Confidence in every word" description="We make professional translation more transparent, more manageable and more dependable for everyone involved." />
            <div className="mt-8 grid gap-5 sm:grid-cols-2">
              <Benefit icon={<ShieldCheck />} title="Verified expertise" text="Credentials and official certifications are reviewed by our team." />
              <Benefit icon={<Clock3 />} title="Clear deadlines" text="Follow progress and milestones from request to final delivery." />
            </div>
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

      <section className="page-container pb-20 lg:pb-24">
        <div className="relative overflow-hidden rounded-3xl bg-primary px-6 py-12 text-center text-primary-foreground sm:px-12 lg:py-16"><div className="absolute -right-16 -top-20 size-64 rounded-full border-[45px] border-primary-foreground/5" />
          <div className="relative mx-auto max-w-2xl">
          <h2 className="mt-5 font-display text-3xl font-extrabold sm:text-4xl">Ready to make every word count?</h2>
          <p className="mt-4 text-sm leading-6 text-primary-foreground/80 sm:text-base">Find the right professional, share your documents and get your project moving today.</p>
          <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
            <Button asChild size="lg" variant="secondary" className="h-12 rounded-xl bg-background text-primary hover:bg-background/90"><Link to="/find-translators">Find a Translator<ArrowRight /></Link></Button><Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground">
            <Link to="/register">Create free account</Link></Button></div></div></div>
      </section>
    </PublicLayout>
  );
}

function Step({ number, icon, title, text }: { number: string; icon: React.ReactNode; title: string; text: string }) {
  return <div className="relative rounded-2xl border bg-background p-6 text-center shadow-soft"><span className="relative mx-auto flex size-20 items-center justify-center rounded-2xl border-8 border-background bg-primary-soft text-primary [&>svg]:size-6">{icon}</span><span className="absolute right-5 top-4 font-display text-xs font-bold text-primary/45">{number}</span><h3 className="mt-5 text-lg font-bold">{title}</h3><p className="mt-2 text-sm leading-6 text-muted-foreground">{text}</p></div>;
}

function Benefit({ icon, title, text }: { icon: React.ReactNode; title: string; text: string }) {
  return <div className="flex gap-3"><span className="flex size-9 shrink-0 items-center justify-center rounded-lg bg-background text-primary shadow-sm [&>svg]:size-4">{icon}</span><div><h3 className="text-sm font-bold">{title}</h3><p className="mt-1.5 text-xs leading-5 text-muted-foreground">{text}</p></div></div>;
}
