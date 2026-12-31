import { useState, type FormEvent } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import {
  ArrowLeft,
  ArrowRight,
  ChevronDown,
  Eye,
  EyeOff,
  FileText,
  Languages,
  ShieldCheck,
  UploadCloud,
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
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useApp } from "@/context/AppContext";
import { TRANSLATOR_TYPES, WILAYAS } from "@/data/constants";
import { createVerificationDocument } from "@/lib/verification-documents";
import type { MockDocument, Role, TranslatorType } from "@/types";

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
export function AuthPage({
  mode,
  initialRole = "client",
}: {
  mode: "login" | "register";
  initialRole?: Role;
}) {
  const navigate = useNavigate();
  const { login, updateClient, updateTranslator } = useApp();
  const [role, setRole] = useState<Role>(
    mode === "register" && initialRole === "admin" ? "client" : initialRole,
  );
  const [name, setName] = useState("");
  const [email, setEmail] = useState(
    mode === "login"
      ? (roleOptions.find((item) => item.id === initialRole)?.email ?? "")
      : "",
  );
  const [phone, setPhone] = useState("");
  const [wilaya, setWilaya] = useState("");
  const [translatorType, setTranslatorType] =
    useState<TranslatorType>("Freelance Translator");
  const [accreditationNumber, setAccreditationNumber] = useState("");
  const [court, setCourt] = useState("");
  const [credentialDocument, setCredentialDocument] = useState<File | null>(
    null,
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

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    setError("");
    if (mode === "register" && name.trim().length < 2)
      return setError("Please enter your full name.");
    if (mode === "register" && !phone.trim())
      return setError("Please enter your phone number.");
    if (mode === "register" && !wilaya)
      return setError("Please select your wilaya.");
    if (
      mode === "register" &&
      role === "translator" &&
      translatorType === "Official Certified Translator" &&
      (!accreditationNumber.trim() || !court.trim() || !credentialDocument)
    )
      return setError(
        "Sworn translators must provide their accreditation number, court or judicial council, and accreditation document.",
      );
    if (!email.includes("@"))
      return setError("Please enter a valid email address.");
    if (password.length < 6)
      return setError("Password must contain at least 6 characters.");
    if (mode === "register" && !terms)
      return setError("Please accept the terms and data protection policy.");
    setLoading(true);
    let accreditationDocuments: MockDocument[] = [];
    if (
      mode === "register" &&
      role === "translator" &&
      translatorType === "Official Certified Translator" &&
      credentialDocument
    ) {
      try {
        accreditationDocuments = [
          await createVerificationDocument(credentialDocument),
        ];
      } catch (uploadError) {
        setLoading(false);
        setError(
          uploadError instanceof Error
            ? uploadError.message
            : "Could not read the accreditation document.",
        );
        return;
      }
    }
    const user = login(
      role,
      mode === "register" ? name.trim() : undefined,
      email,
    );
    if (mode === "register" && user.role === "client") {
      updateClient(user.id, { name: name.trim(), email, phone: phone.trim(), wilaya });
    } else if (mode === "register" && user.role === "translator") {
      const [firstName = "", ...lastName] = name.trim().split(/\s+/);
      updateTranslator(user.id, {
        firstName,
        lastName: lastName.join(" "),
        email,
        phone: phone.trim(),
        wilaya,
        city: "",
        type: translatorType,
        accreditationNumber: translatorType === "Official Certified Translator" ? accreditationNumber.trim() : "",
        court: translatorType === "Official Certified Translator" ? court.trim() : "",
        ...(accreditationDocuments.length
          ? { certificates: accreditationDocuments }
          : {}),
      });
    }
    setLoading(false);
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
          <h1 className="mt-8 font-display text-4xl font-extrabold leading-tight">
            Every great translation starts with the right connection.
          </h1>
          <p className="mt-5 text-base leading-7 text-muted-foreground">
            Join a trusted marketplace where professional expertise, clear
            collaboration and quality come together.
          </p>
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
                <Tabs
                  value={role === "translator" ? "translator" : "client"}
                  onValueChange={(value) => {
                    setRole(value === "translator" ? "translator" : "client");
                    setTerms(false);
                    setError("");
                  }}
                >
                  <TabsList className="grid h-11 w-full grid-cols-2 rounded-lg">
                    <TabsTrigger value="client" className="rounded-md">
                      <UserRound />
                      Client
                    </TabsTrigger>
                    <TabsTrigger value="translator" className="rounded-md">
                      <Languages />
                      Translator
                    </TabsTrigger>
                  </TabsList>
                </Tabs>
              )}
              {mode === "register" && role === "translator" && (
                <p className="text-xs text-muted-foreground">
                  Not sure which type to choose?{" "}
                  <Link
                    to="/become-translator"
                    className="font-semibold text-primary underline-offset-4 hover:underline"
                  >
                    See the difference between a freelancer and a sworn
                    translator.
                  </Link>
                </p>
              )}
              {mode === "register" && (
                <div>
                  <Label htmlFor="name" className="field-label">
                    {role === "translator" ? "Full legal name" : "Full name"}
                  </Label>
                  <Input
                    id="name"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    placeholder="e.g. Amine Benali"
                    className="h-11 rounded-lg"
                    autoComplete="name"
                    required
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
                  required
                />
              </div>
              {mode === "register" && (
                <>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                      <Label htmlFor="phone" className="field-label">
                        Phone number
                      </Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={phone}
                        onChange={(event) => setPhone(event.target.value)}
                        placeholder="+213 555 00 00 00"
                        className="h-11 rounded-lg"
                        autoComplete="tel"
                        required
                      />
                    </div>
                    <div>
                      <Label htmlFor="wilaya" className="field-label">
                        Wilaya
                      </Label>
                      <Select value={wilaya} onValueChange={setWilaya}>
                        <SelectTrigger
                          id="wilaya"
                          className="h-11 rounded-lg"
                          aria-label="Wilaya"
                        >
                          <SelectValue placeholder="Select your wilaya" />
                        </SelectTrigger>
                        <SelectContent>
                          {WILAYAS.map((item) => (
                            <SelectItem key={item} value={item}>
                              {item}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                </>
              )}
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
                    required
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
              {mode === "register" && role === "translator" && (
                <>
                  <div>
                    <Label htmlFor="translator-type" className="field-label">
                      Translator type
                    </Label>
                    <Select
                      value={translatorType}
                      onValueChange={(value) => {
                        const selectedType = TRANSLATOR_TYPES.find(
                          (item) => item === value,
                        );
                        if (selectedType) setTranslatorType(selectedType);
                      }}
                    >
                      <SelectTrigger
                        id="translator-type"
                        className="h-11 rounded-lg"
                      >
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {TRANSLATOR_TYPES.map((item) => (
                          <SelectItem key={item} value={item}>
                            {item === "Official Certified Translator"
                              ? "Sworn translator"
                              : "Freelance translator"}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {translatorType === "Official Certified Translator" && (
                    <div className="space-y-4 rounded-xl border bg-secondary/30 p-4">
                      <p className="text-sm font-semibold">
                        Sworn translator credentials
                      </p>
                      <div>
                        <Label
                          htmlFor="accreditation-number"
                          className="field-label"
                        >
                          Accreditation number
                        </Label>
                        <Input
                          id="accreditation-number"
                          value={accreditationNumber}
                          onChange={(event) =>
                            setAccreditationNumber(event.target.value)
                          }
                          className="h-11 rounded-lg"
                          autoComplete="off"
                          required
                        />
                      </div>
                      <div>
                        <Label htmlFor="court" className="field-label">
                          Court or judicial council
                        </Label>
                        <Input
                          id="court"
                          value={court}
                          onChange={(event) => setCourt(event.target.value)}
                          placeholder="Enter the court or judicial council"
                          className="h-11 rounded-lg"
                          required
                        />
                      </div>
                      <div>
                        <Label
                          htmlFor="credential-document"
                          className="field-label"
                        >
                          Accreditation document (PDF)
                        </Label>
                        <label
                          htmlFor="credential-document"
                          className="flex min-h-11 cursor-pointer items-center gap-2 rounded-lg border bg-background px-3 py-2 text-sm transition hover:border-primary"
                        >
                          {credentialDocument ? (
                            <>
                              <FileText className="size-4 shrink-0 text-primary" />
                              <span className="truncate">
                                {credentialDocument.name}
                              </span>
                            </>
                          ) : (
                            <>
                              <UploadCloud className="size-4 text-primary" />
                              <span>Select accreditation document</span>
                            </>
                          )}
                        </label>
                        <input
                          id="credential-document"
                          type="file"
                          accept=".pdf,application/pdf"
                          className="sr-only"
                          required
                          onChange={(event) =>
                            setCredentialDocument(
                              event.target.files?.[0] ?? null,
                            )
                          }
                        />
                      </div>
                    </div>
                  )}
                </>
              )}
            </div>
            {mode === "register" && (
              <label className="mt-5 flex cursor-pointer items-start gap-3 text-xs leading-5 text-muted-foreground">
                <Checkbox
                  checked={terms}
                  onCheckedChange={(checked) => setTerms(checked === true)}
                  className="mt-0.5"
                />
                {role === "translator"
                  ? "I agree to the Terms of Use, including the prohibition on contacting clients directly, and the Personal Data Protection Policy."
                  : "I agree to the Terms of Use and the Personal Data Protection Policy."}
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
