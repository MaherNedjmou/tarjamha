import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  ChevronDown,
  Eye,
  EyeOff,
  Languages,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { toast } from "sonner";
import { Logo } from "@/components/brand";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useApp } from "@/context/AppContext";
import { CHAT_ENABLED } from "@/lib/features";
import type { Role } from "@/types";

const roleOptions = [
  {
    id: "client" as const,
    label: "Client",
    icon: UserRound,
    email: "client@tarjamha.dz",
  },
  {
    id: "translator" as const,
    label: "Translator",
    icon: Languages,
    email: "translator@tarjamha.dz",
  },
  {
    id: "admin" as const,
    label: "Admin",
    icon: ShieldCheck,
    email: "admin@tarjamha.dz",
  },
];
const registrationRoleOptions = roleOptions.filter(
  (option) => option.id !== "admin",
);

export function AuthPage({
  mode,
  initialRole = "client",
}: {
  mode: "login" | "register";
  initialRole?: Role;
}) {
  const navigate = useNavigate();
  const { login } = useApp();
  const [role, setRole] = useState<Role>(
    mode === "register" && initialRole === "admin" ? "client" : initialRole,
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState(
    mode === "login"
      ? (roleOptions.find((item) => item.id === initialRole)?.email ?? "")
      : "",
  );
  const [password, setPassword] = useState(mode === "login" ? "demo1234" : "");
  const [showPassword, setShowPassword] = useState(false);
  const [terms, setTerms] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const selectRole = (nextRole: Role) => {
    setRole(nextRole);
    if (mode === "login")
      setEmail(roleOptions.find((item) => item.id === nextRole)?.email ?? "");
  };

  const submit = (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (mode === "register" && name.trim().length < 2)
      return setError("Please enter your full name.");
    if (!email.includes("@"))
      return setError("Please enter a valid email address.");
    if (password.length < 6)
      return setError("Password must contain at least 6 characters.");
    if (mode === "register" && !terms)
      return setError("Please accept the prototype terms to continue.");
    setLoading(true);
    const user = login(
      role,
      mode === "register" ? name.trim() : undefined,
      email,
    );
    toast.success(
      `Welcome${mode === "register" ? `, ${user.name.split(" ")[0]}` : " back"}!`,
      { description: `You are using the ${role} demo experience.` },
    );
    void navigate({ to: "/dashboard" });
  };

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-[.9fr_1.1fr]">
      <aside className="relative hidden overflow-hidden bg-primary-soft p-12 lg:flex lg:flex-col">
        <div className="absolute -right-28 -top-28 size-96 rounded-full border-[70px] border-primary/5" />
        <Logo />
        <div className="relative my-auto max-w-md">
          <span className="flex size-12 items-center justify-center rounded-2xl bg-primary text-primary-foreground">
            <Languages className="size-6" />
          </span>
          <h1 className="mt-8 font-display text-4xl font-extrabold leading-tight">
            Every great translation starts with the right connection.
          </h1>
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            Join a trusted marketplace where professional expertise, clear
            collaboration and quality come together.
          </p>
          <div className="mt-8 space-y-4">
            {[
              "Verified translator credentials",
              "Clear orders and revision history",
              ...(CHAT_ENABLED ? ["Secure, order-specific conversations"] : []),
            ].map((item) => (
              <div
                key={item}
                className="flex items-center gap-3 text-sm font-medium"
              >
                <span className="flex size-6 items-center justify-center rounded-full bg-background text-primary">
                  <Check className="size-3.5" />
                </span>
                {item}
              </div>
            ))}
          </div>
        </div>
        <p className="relative text-xs text-muted-foreground">
          Professional translation, made simple.
        </p>
      </aside>
      <main className="flex items-center justify-center px-5 py-10 sm:px-10">
        <div className="w-full max-w-lg">
          <div className="mb-8 flex items-center justify-between">
            <div className="lg:hidden">
              <Logo />
            </div>
            <Button
              asChild
              variant="ghost"
              size="sm"
              className="ml-auto text-muted-foreground"
            >
              <Link to="/">
                <ArrowLeft />
                Back to website
              </Link>
            </Button>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
              {mode === "login" ? "Welcome back" : "Join Tarjamha"}
            </p>
            <h2 className="mt-3 font-display text-3xl font-extrabold">
              {mode === "login"
                ? "Log in to your account"
                : "Create your free account"}
            </h2>
            <p className="mt-2 text-sm leading-6 text-muted-foreground">
              {mode === "login"
                ? "Choose a demo role to explore the complete platform."
                : "Choose how you want to use the marketplace. No real account is created."}
            </p>
          </div>
          <form onSubmit={submit} className="mt-8">
            <div className="mt-5 space-y-4">
              {mode === "register" && (
                <div>
                  <Label htmlFor="role" className="field-label">
                    I want to join as
                  </Label>
                  <Select
                    value={role}
                    onValueChange={(value) => {
                      const nextRole = registrationRoleOptions.find(
                        (option) => option.id === value,
                      );
                      if (nextRole) selectRole(nextRole.id);
                    }}
                  >
                    <SelectTrigger id="role" className="h-11 rounded-lg">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {registrationRoleOptions.map((option) => (
                        <SelectItem key={option.id} value={option.id}>
                          {option.label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
              {mode === "register" && (
                <div>
                  <Label htmlFor="name" className="field-label">
                    Full name
                  </Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. Amine Benali"
                    className="h-11 rounded-lg"
                    autoComplete="name"
                  />
                </div>
              )}
              <div>
                <Label htmlFor="email" className="field-label">
                  Email address
                </Label>
                <Input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(event) => setEmail(event.target.value)}
                  placeholder="you@company.com"
                  className="h-11 rounded-lg"
                  autoComplete="email"
                />
              </div>
              <div>
                <div className="flex items-center justify-between">
                  <Label htmlFor="password" className="field-label">
                    Password
                  </Label>
                  {mode === "login" && (
                    <span className="mb-1.5 text-xs text-muted-foreground">
                      Demo: demo1234
                    </span>
                  )}
                </div>
                <div className="relative">
                  <Input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    value={password}
                    onChange={(event) => setPassword(event.target.value)}
                    placeholder="At least 6 characters"
                    className="h-11 rounded-lg pr-10"
                    autoComplete={
                      mode === "login" ? "current-password" : "new-password"
                    }
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    aria-label={
                      showPassword ? "Hide password" : "Show password"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="size-4" />
                    ) : (
                      <Eye className="size-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
            {mode === "register" && (
              <label className="mt-5 flex cursor-pointer items-start gap-3 text-xs leading-5 text-muted-foreground">
                <Checkbox
                  checked={terms}
                  onCheckedChange={(checked) => setTerms(checked === true)}
                  className="mt-0.5"
                />
                I understand this is a frontend prototype and agree to the
                simulated terms of service and privacy policy.
              </label>
            )}
            {error && (
              <p
                role="alert"
                className="mt-4 rounded-lg bg-destructive/10 px-3 py-2.5 text-xs font-medium text-destructive"
              >
                {error}
              </p>
            )}
            <Button
              type="submit"
              size="lg"
              disabled={loading}
              className="mt-6 h-12 w-full rounded-xl"
            >
              {loading
                ? "Opening your workspace…"
                : mode === "login"
                  ? "Log in to dashboard"
                  : "Create account"}
              <ArrowRight />
            </Button>
          </form>
          <p className="mt-6 text-center text-sm text-muted-foreground">
            {mode === "login" ? "New to Tarjamha?" : "Already have an account?"}{" "}
            <Link
              to={mode === "login" ? "/register" : "/login"}
              className="font-semibold text-primary hover:underline"
            >
              {mode === "login" ? "Create an account" : "Log in"}
            </Link>
          </p>
          <p className="mt-5 text-center text-[11px] text-muted-foreground">
            Prototype only · No real authentication or credentials are stored on
            a server.
          </p>
        </div>
      </main>
      {mode === "login" && (
        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button
              variant="outline"
              size="sm"
              className="fixed bottom-4 right-4 z-40 rounded-full bg-background/95 shadow-md sm:bottom-6 sm:right-6"
            >
              Testing accounts
              <ChevronDown />
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent
            align="end"
            side="top"
            sideOffset={8}
            className="min-w-60"
          >
            {roleOptions.map((option) => {
              const Icon = option.icon;
              return (
                <DropdownMenuItem
                  key={option.id}
                  onSelect={() => {
                    selectRole(option.id);
                    setPassword("demo1234");
                  }}
                  className="py-2.5"
                >
                  <Icon />
                  <span className="flex flex-col">
                    <span className="font-medium">{option.label}</span>
                    <span className="text-xs text-muted-foreground">
                      {option.email}
                    </span>
                  </span>
                </DropdownMenuItem>
              );
            })}
            <DropdownMenuSeparator />
            <div className="px-2 py-1.5 text-xs text-muted-foreground">
              Password: demo1234
            </div>
          </DropdownMenuContent>
        </DropdownMenu>
      )}
    </div>
  );
}
