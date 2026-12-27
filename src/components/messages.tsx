import { useEffect, useMemo, useState, type FormEvent } from "react";
import { Link, useNavigate, useSearch } from "@tanstack/react-router";
import { ArrowLeft, Download, FileText, MessageSquareText, Paperclip, Search, Send, X } from "lucide-react";
import { toast } from "sonner";
import { DashboardPageHeader } from "@/components/dashboard-layout";
import { EmptyState, TranslatorAvatar } from "@/components/shared";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useApp } from "@/context/AppContext";
import { canTranslatorViewClient, downloadMockDocument } from "@/lib/order-utils";
import { cn } from "@/lib/utils";
import type { MockDocument } from "@/types";

export function MessagesPage() {
  const { user, conversations, orders, translators, clients, sendMessage, markConversationRead } = useApp();
  const search = useSearch({ from: "/dashboard/$section" });
  const navigate = useNavigate({ from: "/dashboard/$section" });
  const [text, setText] = useState("");
  const [attachment, setAttachment] = useState<MockDocument | undefined>();
  const [mobileChat, setMobileChat] = useState(false);
  const role = user?.role ?? "client";
  const userId = user?.id ?? "c1";
  const visible = useMemo(() => conversations.filter((conversation) => {
    if (role === "client" && conversation.clientId !== userId) return false;
    if (role === "translator" && conversation.translatorId !== userId) return false;
    if (search.order && conversation.orderId !== search.order) return false;
    const order = orders.find((item) => item.id === conversation.orderId);
    const other = role === "translator" && order && !canTranslatorViewClient(order.status)
      ? "Anonymous client"
      : role === "client" ? translators.find((translator) => translator.id === conversation.translatorId)?.name : clients.find((client) => client.id === conversation.clientId)?.name;
    if (search.q && !`${other ?? ""} ${conversation.orderId}`.toLowerCase().includes(search.q.toLowerCase())) return false;
    return true;
  }), [conversations, orders, role, userId, search.order, search.q, translators, clients]);
  const selected = visible.find((conversation) => conversation.id === search.conversation) ?? visible[0];

  useEffect(() => {
    if (selected?.id) markConversationRead(selected.id);
  }, [selected?.id, userId]);

  const updateSearch = (next: { q?: string | undefined; conversation?: string | undefined }) => void navigate({ to: ".", search: (previous) => ({ ...previous, ...next }) });
  const selectConversation = (id: string) => { updateSearch({ conversation: id }); setMobileChat(true); };
  const send = (event: FormEvent) => {
    event.preventDefault();
    if (!selected || (!text.trim() && !attachment)) return;
    sendMessage(selected.id, text, attachment);
    setText(""); setAttachment(undefined);
  };

  return <><DashboardPageHeader title="Messages" description="Order-specific conversations keep every question and file in context." /><div className="surface-card flex h-[calc(100vh-13rem)] min-h-[35rem] overflow-hidden">
    <aside className={cn("w-full shrink-0 flex-col border-r md:flex md:w-80", mobileChat ? "hidden" : "flex")}><div className="border-b p-4"><div className="relative"><Search className="absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" /><Input value={search.q ?? ""} onChange={(event) => updateSearch({ q: event.target.value })} placeholder="Search conversations…" className="h-10 rounded-lg border-0 bg-secondary pl-9 shadow-none" aria-label="Search conversations" /></div></div><div className="flex-1 overflow-y-auto">{visible.length ? visible.map((conversation) => {
      const order = orders.find((item) => item.id === conversation.orderId);
      const otherName = role === "translator" && order && !canTranslatorViewClient(order.status)
        ? "Anonymous client"
        : role === "client" ? translators.find((translator) => translator.id === conversation.translatorId)?.name : clients.find((client) => client.id === conversation.clientId)?.name;
      const last = conversation.messages[conversation.messages.length - 1];
      const unread = conversation.messages.filter((message) => message.senderId !== userId && !message.readBy.includes(userId)).length;
      return <button key={conversation.id} onClick={() => selectConversation(conversation.id)} className={cn("flex w-full gap-3 border-b p-4 text-left transition hover:bg-secondary/60", selected?.id === conversation.id && "bg-primary-soft/65")}><span className="flex size-10 shrink-0 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{otherName?.split(" ").map((part) => part[0]).join("").slice(0, 2) ?? "TR"}</span><span className="min-w-0 flex-1"><span className="flex items-center justify-between gap-2"><span className="truncate text-sm font-bold">{otherName ?? "Platform user"}</span>{unread > 0 && <span className="flex size-5 shrink-0 items-center justify-center rounded-full bg-primary text-[10px] text-primary-foreground">{unread}</span>}</span><span className="mt-0.5 block text-[10px] font-medium text-primary">{conversation.orderId} · {order?.title ?? "Translation order"}</span><span className="mt-1.5 block truncate text-xs text-muted-foreground">{last?.text || last?.attachment?.name || "No messages yet"}</span></span></button>;
    }) : <div className="p-6 text-center"><MessageSquareText className="mx-auto size-6 text-muted-foreground" /><p className="mt-3 text-sm font-semibold">No conversations found</p><p className="mt-1 text-xs leading-5 text-muted-foreground">Try another search or open a different order.</p></div>}</div></aside>
    <section className={cn("min-w-0 flex-1 flex-col md:flex", mobileChat ? "flex" : "hidden")}>{selected ? (() => {
      const order = orders.find((item) => item.id === selected.orderId);
      const otherName = role === "translator" && order && !canTranslatorViewClient(order.status)
        ? "Anonymous client"
        : role === "client" ? translators.find((translator) => translator.id === selected.translatorId)?.name : clients.find((client) => client.id === selected.clientId)?.name;
      const otherTranslator = translators.find((translator) => translator.id === selected.translatorId);
      return <><div className="flex h-[4.5rem] items-center gap-3 border-b px-4"><Button variant="ghost" size="icon-sm" className="md:hidden" onClick={() => setMobileChat(false)} aria-label="Back to conversations"><ArrowLeft /></Button>{otherTranslator && role === "client" ? <TranslatorAvatar translator={otherTranslator} size="sm" /> : <span className="flex size-9 items-center justify-center rounded-full bg-primary-soft text-xs font-bold text-primary">{otherName?.split(" ").map((part) => part[0]).join("").slice(0, 2)}</span>}<div className="min-w-0 flex-1"><p className="truncate text-sm font-bold">{otherName}</p><p className="mt-0.5 truncate text-[11px] text-muted-foreground">{selected.orderId} · {order?.title}</p></div><Button asChild variant="outline" size="sm" className="hidden rounded-lg sm:inline-flex"><Link to="/orders/$orderId" params={{ orderId: selected.orderId }}>View order</Link></Button></div><div className="flex-1 space-y-5 overflow-y-auto bg-secondary/25 p-4 sm:p-6">{selected.messages.length ? selected.messages.map((message) => {
        const own = message.senderId === userId;
        return <div key={message.id} className={cn("flex", own ? "justify-end" : "justify-start")}><div className={cn("max-w-[85%] rounded-2xl px-4 py-3 shadow-sm sm:max-w-[70%]", own ? "rounded-br-md bg-primary text-primary-foreground" : "rounded-bl-md border bg-background")}>{message.text && <p className="whitespace-pre-wrap text-sm leading-6">{message.text}</p>}{message.attachment && <button onClick={() => { downloadMockDocument(message.attachment!.name, selected.orderId); toast.success("Attachment downloaded"); }} className={cn("mt-2 flex w-full items-center gap-2 rounded-lg p-2.5 text-left", own ? "bg-primary-foreground/10" : "bg-secondary")}><FileText className="size-4 shrink-0" /><span className="min-w-0 flex-1"><span className="block truncate text-xs font-semibold">{message.attachment.name}</span><span className={cn("text-[10px]", own ? "text-primary-foreground/70" : "text-muted-foreground")}>{message.attachment.size}</span></span><Download className="size-3.5" /></button>}<p className={cn("mt-1.5 text-right text-[10px]", own ? "text-primary-foreground/65" : "text-muted-foreground")}>{message.time}</p></div></div>;
      }) : <div className="flex h-full items-center justify-center text-center"><div><MessageSquareText className="mx-auto size-7 text-muted-foreground" /><p className="mt-3 text-sm font-semibold">Start the conversation</p><p className="mt-1 text-xs text-muted-foreground">Ask a question about {selected.orderId}.</p></div></div>}</div><form onSubmit={send} className="border-t bg-background p-3 sm:p-4">{attachment && <div className="mb-2 flex items-center gap-2 rounded-lg bg-secondary px-3 py-2 text-xs"><FileText className="size-4 text-primary" /><span className="min-w-0 flex-1 truncate">{attachment.name}</span><button type="button" onClick={() => setAttachment(undefined)} aria-label="Remove attachment"><X className="size-4" /></button></div>}<div className="flex items-end gap-2"><label className="flex size-10 shrink-0 cursor-pointer items-center justify-center rounded-lg text-muted-foreground transition hover:bg-secondary hover:text-primary" aria-label="Attach a document"><Paperclip className="size-5" /><input type="file" className="sr-only" onChange={(event) => { const file = event.target.files?.[0]; if (file) setAttachment({ name: file.name, size: `${Math.max(1, Math.round(file.size / 1024))} KB`, type: file.type || "application/octet-stream" }); }} /></label><textarea value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey) { event.preventDefault(); if (text.trim() || attachment) { sendMessage(selected.id, text, attachment); setText(""); setAttachment(undefined); } } }} placeholder="Write a message…" aria-label="Message" rows={1} className="max-h-28 min-h-10 flex-1 resize-none rounded-xl border bg-secondary/45 px-3 py-2.5 text-sm outline-none focus:border-primary" /><Button type="submit" size="icon" className="size-10 shrink-0 rounded-xl" disabled={!text.trim() && !attachment} aria-label="Send message"><Send /></Button></div></form></>;
    })() : <div className="flex flex-1 items-center justify-center"><EmptyState title="No conversation selected" description="Choose an order conversation to start collaborating." /></div>}</section>
  </div></>;
}
