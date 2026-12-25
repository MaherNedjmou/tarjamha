import { useState, type ReactNode } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowRight, Linkedin, Menu, ShieldCheck, X } from "lucide-react";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { useApp } from "@/context/AppContext";

const links = [
  { label: "Home", to: "/" },
  { label: "How It Works", to: "/how-it-works" },
  { label: "Become a Translator", to: "/become-translator" },
  { label: "About Us", to: "/about" },
] as const;

export function PublicLayout({ children }: { children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const { user } = useApp();
  return (
    <div className="min-h-screen bg-background">
      <header className="sticky top-0 z-40 border-b bg-background/95 backdrop-blur-md">
        <div className="page-container flex h-[4.5rem] items-center justify-between gap-5">
          <Logo />
          <nav className="hidden items-center gap-6 lg:flex" aria-label="Main navigation">
            {links.map((link) => <Link key={link.to} to={link.to} className="text-[13px] font-medium text-muted-foreground transition-colors hover:text-primary" activeProps={{ className: "text-primary" }}>{link.label}</Link>)}
          </nav>
          <div className="hidden items-center gap-2 sm:flex">
            <Button asChild variant={user ? "default" : "ghost"} className="rounded-lg"><Link to="/login">Login</Link></Button>
            {!user && <Button asChild className="rounded-lg px-5"><Link to="/register">Get started<ArrowRight /></Link></Button>}
          </div>
          <Button variant="ghost" size="icon" className="sm:hidden" onClick={() => setOpen(!open)} aria-label={open ? "Close navigation" : "Open navigation"}>{open ? <X /> : <Menu />}</Button>
        </div>
        {open && <div className="border-t bg-background px-5 py-5 sm:hidden"><nav className="flex flex-col gap-1">{links.map((link) => <Link key={link.to} to={link.to} onClick={() => setOpen(false)} className="rounded-lg px-3 py-2.5 text-sm font-medium hover:bg-accent">{link.label}</Link>)}<Button asChild variant="outline" className="mt-3 rounded-lg"><Link to="/login" onClick={() => setOpen(false)}>Login</Link></Button>{!user && <Button asChild className="rounded-lg"><Link to="/register" onClick={() => setOpen(false)}>Get started<ArrowRight /></Link></Button>}</nav></div>}
      </header>
      <main>{children}</main>
      <footer className="border-t bg-secondary/35">
        <div className="page-container grid gap-10 py-12 md:grid-cols-[1.5fr_1fr_1fr_1fr]">
          <div><Logo /><p className="mt-4 max-w-xs text-sm leading-6 text-muted-foreground">Professional translation, built on trust. Connect with verified language experts across Algeria and beyond.</p><div className="mt-5 inline-flex items-center gap-2 rounded-lg border bg-background px-3 py-2 text-xs font-medium text-muted-foreground"><ShieldCheck className="size-4 text-primary" />Confidential by design</div></div>
          <FooterColumn title="Marketplace" items={[{ label: "How it works", to: "/how-it-works" }, { label: "Become a translator", to: "/become-translator" }]} />
          <FooterColumn title="Company" items={[{ label: "About us", to: "/about" }, { label: "Contact", to: "/about" }, { label: "Help centre", to: "/how-it-works" }]} />
          <div><h3 className="text-sm font-bold">Get started</h3><p className="mt-4 text-sm leading-6 text-muted-foreground">Ready for a translation you can rely on?</p><Button asChild variant="outline" className="mt-4 rounded-lg"><Link to="/register">Create free account<ArrowRight /></Link></Button><a href="https://www.linkedin.com" target="_blank" rel="noreferrer" aria-label="Tarjamha on LinkedIn" className="mt-5 flex size-8 items-center justify-center rounded-lg border bg-background text-muted-foreground hover:text-primary"><Linkedin className="size-4" /></a></div>
        </div>
        <div className="border-t"><div className="page-container flex flex-col gap-2 py-5 text-xs text-muted-foreground sm:flex-row sm:items-center sm:justify-between"><p>© 2026 Tarjamha. All rights reserved.</p><p>Frontend prototype · Simulated services and payments</p></div></div>
      </footer>
    </div>
  );
}

function FooterColumn({ title, items }: { title: string; items: ReadonlyArray<{ label: string; to: string }> }) {
  return <div><h3 className="text-sm font-bold">{title}</h3><div className="mt-4 flex flex-col gap-3">{items.map((item) => <Link key={item.label} to={item.to} className="text-sm text-muted-foreground hover:text-primary">{item.label}</Link>)}</div></div>;
}
