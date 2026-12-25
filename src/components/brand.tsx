import { Link } from "@tanstack/react-router";
import { cn } from "@/lib/utils";
import logoImage from "@/assets/logo.png";

export function Logo({ className, linked = true }: { className?: string; linked?: boolean }) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <img src={logoImage} alt="Tarjamha logo" className="h-10 w-10" />
      <span className="font-display text-[1.35rem] font-extrabold tracking-tight text-foreground">Tarjamha<span className="text-primary">.</span></span>
    </span>
  );
  return linked ? <Link to="/" aria-label="Tarjamha home">{content}</Link> : content;
}
