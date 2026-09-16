"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { Bot, Building2, MessageCircle, Minus, Send, X } from "lucide-react";
import {
  Conversation,
  ConversationContent,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import { Message, MessageContent, MessageResponse } from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputFooter,
  PromptInputSubmit,
  PromptInputTextarea,
} from "@/components/ai-elements/prompt-input";
import { Button } from "@/components/ui/button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";

type ChatMessage = { id: number; role: "user" | "assistant"; text: string };

const starter: ChatMessage[] = [
  {
    id: 1,
    role: "assistant",
    text: "Welcome to **Aureon Build**. Ask about our projects, request a quote, or check a construction milestone.",
  },
];

export function SiteChat() {
  const [open, setOpen] = useState(false);
  const [minimized, setMinimized] = useState(false);
  const [thinking, setThinking] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>(starter);

  const handleSubmit = ({ text }: { text: string }) => {
    const clean = text.trim();
    if (!clean) return;
    setMessages((current) => [...current, { id: Date.now(), role: "user", text: clean }]);
    setThinking(true);
    window.setTimeout(() => {
      setMessages((current) => [
        ...current,
        {
          id: Date.now() + 1,
          role: "assistant",
          text: "Thank you. Our project team can help with **residential, commercial, and mixed-use developments**. Share your location and approximate budget in the quote form, and we’ll shape the next step.",
        },
      ]);
      setThinking(false);
    }, 950);
  };

  return (
    <div className="fixed bottom-5 right-5 z-[70] flex flex-col items-end gap-3 sm:bottom-7 sm:right-7">
      <AnimatePresence>
        {open && !minimized ? (
          <motion.aside
            initial={{ opacity: 0, y: 24, scale: 0.94 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 18, scale: 0.96 }}
            transition={{ type: "spring", stiffness: 290, damping: 26 }}
            className="chat-panel flex h-[min(560px,72vh)] w-[min(380px,calc(100vw-2rem))] flex-col overflow-hidden"
            aria-label="Aureon project assistant"
          >
            <header className="flex items-center gap-3 border-b border-border/70 px-4 py-3.5">
              <div className="grid size-10 place-items-center border border-primary/40 bg-primary/10 text-primary">
                <Building2 className="size-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="font-display text-sm font-semibold text-foreground">Aureon Project Desk</p>
                <p className="flex items-center gap-1.5 text-[11px] text-muted-foreground">
                  <span className="size-1.5 rounded-full bg-online shadow-[0_0_9px_var(--online)]" /> Online now
                </p>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setMinimized(true)} aria-label="Minimize chat">
                <Minus />
              </Button>
              <Button variant="ghost" size="icon" onClick={() => setOpen(false)} aria-label="Close chat">
                <X />
              </Button>
            </header>
            <Conversation className="min-h-0 bg-chat">
              <ConversationContent className="gap-4 p-4">
                {messages.map((message) => (
                  <Message key={message.id} from={message.role}>
                    <MessageContent className="chat-message">
                      <MessageResponse>{message.text}</MessageResponse>
                    </MessageContent>
                  </Message>
                ))}
                {thinking ? (
                  <Message from="assistant">
                    <MessageContent className="flex-row items-center gap-2 text-muted-foreground">
                      <Bot className="size-4 text-primary" />
                      <span className="typing-dots"><i /><i /><i /></span>
                    </MessageContent>
                  </Message>
                ) : null}
              </ConversationContent>
              <ConversationScrollButton />
            </Conversation>
            <div className="border-t border-border/70 p-3">
              <PromptInput onSubmit={handleSubmit} className="chat-composer">
                <PromptInputTextarea placeholder="Ask about a project…" className="min-h-[56px] text-sm" />
                <PromptInputFooter className="justify-end pt-0">
                  <PromptInputSubmit disabled={thinking} aria-label="Send message">
                    <Send className="size-4" />
                  </PromptInputSubmit>
                </PromptInputFooter>
              </PromptInput>
            </div>
          </motion.aside>
        ) : null}
      </AnimatePresence>

      <div className="flex items-center gap-3">
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <a
                href="https://wa.me/919876543210?text=Hello%20Aureon%20Build"
                target="_blank"
                rel="noreferrer"
                className="floating-action whatsapp-pulse"
                aria-label="Chat with us on WhatsApp"
              >
                <MessageCircle className="size-5" />
              </a>
            </TooltipTrigger>
            <TooltipContent side="top">Chat with us on WhatsApp</TooltipContent>
          </Tooltip>
        </TooltipProvider>
        <Button
          className="floating-action size-14 rounded-full"
          size="icon"
          onClick={() => {
            setOpen(true);
            setMinimized(false);
          }}
          aria-label="Open project assistant"
        >
          <Building2 className="size-5" />
        </Button>
      </div>
    </div>
  );
}