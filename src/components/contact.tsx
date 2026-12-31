import type { FormEvent } from "react";
import { ArrowRight, Building2, Check, Settings2 } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/public-layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

export function ContactPage() {
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    toast.info("Inquiry preview only", {
      description: "This prototype does not send messages to the Tarjamha team.",
    });
  };

  return (
    <PublicLayout>
      <section className="border-b bg-primary-soft/45">
        <div className="page-container py-16 text-center lg:py-20">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
            Contact us
          </p>
          <h1 className="mx-auto mt-4 max-w-4xl font-display text-4xl font-extrabold leading-tight sm:text-5xl">
            Translation tailored to your organization
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-base leading-7 text-muted-foreground">
            Tell us what you need, and explore how a customized translation
            service could fit your work.
          </p>
        </div>
      </section>

      <section className="page-container grid gap-8 py-12 lg:grid-cols-[.9fr_1.1fr] lg:gap-12 lg:py-16">
        <div>
          <div className="surface-card p-6 sm:p-8">
            <span className="flex size-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
              <Building2 className="size-6" />
            </span>
            <h2 className="mt-5 font-display text-2xl font-extrabold">
              For businesses, associations and institutions
            </h2>
            <p className="mt-3 text-sm leading-6 text-muted-foreground">
              If you represent a society, own a business, or work with an
              organization, contact us about a customized translation service
              for your needs.
            </p>
            <ul className="mt-6 space-y-3">
              {[
                "Ongoing or high-volume document translation",
                "Consistent terminology for your organization",
                "Website, marketing and business content",
                "Document workflows with specific submission requirements",
              ].map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm">
                  <Check className="mt-0.5 size-4 shrink-0 text-primary" />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-5 rounded-xl border bg-secondary/35 p-5">
            <Settings2 className="size-5 text-primary" />
            <h3 className="mt-3 text-sm font-bold">
              A service shaped around your workflow
            </h3>
            <p className="mt-2 text-xs leading-5 text-muted-foreground">
              Share your language pairs, terminology, file formats, recurring
              volume and preferred delivery schedule.
            </p>
          </div>
        </div>

        <form onSubmit={submit} className="surface-card p-6 sm:p-8">
          <h2 className="text-lg font-bold">Describe your translation needs</h2>
          <p className="mt-2 text-sm leading-6 text-muted-foreground">
            Share a few details to outline the kind of tailored service you are
            looking for.
          </p>
          <div className="mt-6 grid gap-5 sm:grid-cols-2">
            <div>
              <Label htmlFor="contact-name" className="field-label">
                Your name
              </Label>
              <Input
                id="contact-name"
                name="name"
                autoComplete="name"
                required
                className="h-11"
              />
            </div>
            <div>
              <Label htmlFor="contact-organization" className="field-label">
                Organization or business
              </Label>
              <Input
                id="contact-organization"
                name="organization"
                autoComplete="organization"
                placeholder="Optional"
                className="h-11"
              />
            </div>
            <div>
              <Label htmlFor="contact-email" className="field-label">
                Email address
              </Label>
              <Input
                id="contact-email"
                name="email"
                type="email"
                autoComplete="email"
                required
                className="h-11"
              />
            </div>
            <div>
              <Label htmlFor="contact-phone" className="field-label">
                Phone number
              </Label>
              <Input
                id="contact-phone"
                name="phone"
                type="tel"
                autoComplete="tel"
                placeholder="Optional"
                className="h-11"
              />
            </div>
            <div className="sm:col-span-2">
              <Label htmlFor="contact-message" className="field-label">
                What would you like translated?
              </Label>
              <Textarea
                id="contact-message"
                name="message"
                required
                placeholder="Include the languages, document types, approximate volume, and preferred timing."
                className="min-h-32"
              />
            </div>
          </div>
          <p className="mt-5 rounded-lg bg-secondary/50 p-3 text-xs leading-5 text-muted-foreground">
            This is a frontend prototype. Submitting the form will not send your
            inquiry to Tarjamha.
          </p>
          <Button type="submit" className="mt-5 h-11 w-full rounded-lg">
            Preview inquiry
            <ArrowRight />
          </Button>
        </form>
      </section>
    </PublicLayout>
  );
}
