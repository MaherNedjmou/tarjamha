import { useMemo, useState } from "react";
import { Filter, RotateCcw, Search, SlidersHorizontal, X } from "lucide-react";
import { EmptyState, TranslatorCard } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useApp } from "@/context/AppContext";
import { DOMAINS, LANGUAGES, TRANSLATOR_TYPES, WILAYAS } from "@/data/constants";

export interface MarketplaceFilters {
  q?: string | undefined;
  domain?: string | undefined;
  source?: string | undefined;
  target?: string | undefined;
  wilaya?: string | undefined;
  type?: string | undefined;
  rating?: string | undefined;
  sort?: string | undefined;
}

export function Marketplace({ filters, onChange, embedded = false }: { filters: MarketplaceFilters; onChange: (next: MarketplaceFilters) => void; embedded?: boolean }) {
  const { translators } = useApp();
  const [filtersOpen, setFiltersOpen] = useState(true);
  const filtersVisible = embedded || filtersOpen;
  const results = useMemo(() => {
    const query = (filters.q ?? "").trim().toLowerCase();
    return translators.filter((translator) => {
      if (query && !`${translator.name} ${translator.domains.join(" ")}`.toLowerCase().includes(query)) return false;
      if (filters.domain && !translator.domains.includes(filters.domain)) return false;
      if (filters.source && !translator.languages.some((pair) => pair.source === filters.source)) return false;
      if (filters.target && !translator.languages.some((pair) => pair.target === filters.target)) return false;
      if (filters.wilaya && translator.wilaya !== filters.wilaya) return false;
      if (filters.type && translator.type !== filters.type) return false;
      if (filters.rating && translator.rating < Number(filters.rating)) return false;
      return true;
    }).sort((a, b) => {
      if (filters.sort === "price-low") return a.startingPrice - b.startingPrice;
      if (filters.sort === "price-high") return b.startingPrice - a.startingPrice;
      if (filters.sort === "orders") return b.completedOrders - a.completedOrders;
      return b.rating - a.rating;
    });
  }, [translators, filters]);

  const activeCount = [filters.domain, filters.source, filters.target, filters.wilaya, filters.type, filters.rating].filter(Boolean).length;
  const clear = () => onChange({ q: "", domain: undefined, source: undefined, target: undefined, wilaya: undefined, type: undefined, rating: undefined, sort: "rating" });

  return (
    <div className={embedded ? "" : "page-container py-10 lg:py-14"}>
      {!embedded && <div className="mb-8"><p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">Professional marketplace</p><h1 className="mt-3 font-display text-3xl font-extrabold sm:text-4xl">Find the right translator</h1><p className="mt-3 max-w-2xl text-sm leading-6 text-muted-foreground">Compare verified expertise, language pairs and transparent starting rates to choose the right professional for your project.</p></div>}
      <div className="grid items-start gap-6 lg:grid-cols-[16rem_minmax(0,1fr)]">
        <aside className="surface-card lg:sticky lg:top-24">
          {embedded ? <div className="flex items-center gap-2 p-4 text-sm font-bold"><SlidersHorizontal className="size-4 text-primary" />Filters{activeCount > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">{activeCount}</span>}</div> : <button className="flex w-full items-center justify-between p-4 text-sm font-bold" onClick={() => setFiltersOpen(!filtersOpen)}><span className="flex items-center gap-2"><SlidersHorizontal className="size-4 text-primary" />Filters{activeCount > 0 && <span className="flex size-5 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">{activeCount}</span>}</span>{filtersOpen ? <X className="size-4 lg:hidden" /> : <Filter className="size-4 lg:hidden" />}</button>}
          {filtersVisible && <div className="space-y-4 border-t p-4">
            <FilterSelect label="Translation domain" value={filters.domain} onValueChange={(domain) => onChange({ domain })} placeholder="All domains" options={[...DOMAINS]} />
            <FilterSelect label="Source language" value={filters.source} onValueChange={(source) => onChange({ source })} placeholder="Any source" options={[...LANGUAGES]} />
            <FilterSelect label="Target language" value={filters.target} onValueChange={(target) => onChange({ target })} placeholder="Any target" options={[...LANGUAGES]} />
            <FilterSelect label="Wilaya" value={filters.wilaya} onValueChange={(wilaya) => onChange({ wilaya })} placeholder="All locations" options={[...WILAYAS]} />
            <FilterSelect label="Translator type" value={filters.type} onValueChange={(type) => onChange({ type })} placeholder="All types" options={[...TRANSLATOR_TYPES]} />
            <div><Label className="field-label">Minimum rating</Label><Select value={filters.rating ?? "all"} onValueChange={(value) => onChange({ rating: value === "all" ? undefined : value })}><SelectTrigger className="h-10 rounded-lg bg-background"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="all">Any rating</SelectItem><SelectItem value="4.8">4.8 & above</SelectItem><SelectItem value="4.5">4.5 & above</SelectItem><SelectItem value="4">4.0 & above</SelectItem></SelectContent></Select></div>
            <Button variant="ghost" size="sm" className="w-full rounded-lg text-muted-foreground" onClick={clear}><RotateCcw />Reset filters</Button>
          </div>}
        </aside>
        <div className="min-w-0">
          <div className="surface-card flex flex-col gap-3 p-3 sm:flex-row">
            <div className="relative flex-1"><Search className="absolute left-3.5 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={filters.q ?? ""} onChange={(event) => onChange({ q: event.target.value })} placeholder="Search by translator name or specialty…" className="h-11 rounded-lg border-0 bg-secondary/70 pl-10 shadow-none focus-visible:ring-1" aria-label="Search translators" /></div>
            <Select value={filters.sort ?? "rating"} onValueChange={(sort) => onChange({ sort })}><SelectTrigger className="h-11 rounded-lg sm:w-48"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="rating">Highest rated</SelectItem><SelectItem value="price-low">Price: low to high</SelectItem><SelectItem value="price-high">Price: high to low</SelectItem><SelectItem value="orders">Most experienced</SelectItem></SelectContent></Select>
          </div>
          <div className="my-5 flex items-center justify-between"><p className="text-sm text-muted-foreground"><strong className="text-foreground">{results.length}</strong> translator{results.length === 1 ? "" : "s"} found</p><p className="hidden text-xs text-muted-foreground sm:block">All prices in Algerian dinars</p></div>
          {results.length ? <div className="grid gap-5 xl:grid-cols-2">{results.map((translator) => <TranslatorCard key={translator.id} translator={translator} profileRoute={embedded ? "client" : "public"} />)}</div> : <EmptyState title="No translators match your search" description="Try removing a filter or searching with a broader name or specialty." action={<Button variant="outline" className="rounded-lg" onClick={clear}>Clear all filters</Button>} />}
        </div>
      </div>
    </div>
  );
}

function FilterSelect({ label, value, onValueChange, placeholder, options }: { label: string; value?: string | undefined; onValueChange: (value: string | undefined) => void; placeholder: string; options: string[] }) {
  return <div><Label className="field-label">{label}</Label><Select value={value ?? "all"} onValueChange={(next) => onValueChange(next === "all" ? undefined : next)}><SelectTrigger className="h-10 rounded-lg bg-background"><SelectValue placeholder={placeholder} /></SelectTrigger><SelectContent><SelectItem value="all">{placeholder}</SelectItem>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent></Select></div>;
}
