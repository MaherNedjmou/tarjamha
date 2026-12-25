import { Link } from "@tanstack/react-router";
import { Languages } from "lucide-react";
import { cn } from "@/lib/utils";

export function Logo({ className, linked = true }: { className?: string; linked?: boolean }) {
  const content = (
    <span className={cn("inline-flex items-center gap-2.5", className)}>
      <span className="flex size-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-sm">
        <Languages className="size-5" strokeWidth={2.2} />
      </span>
      <span className="font-display text-[1.35rem] font-extrabold tracking-tight text-foreground">tarjamha<span className="text-primary">.</span></span>
    </span>
  );
  return linked ? <Link to="/" aria-label="Tarjamha home">{content}</Link> : content;
}
