
"use client";
import { createClient } from "./lib/supabase/client";
import { useEffect, useRef, useState } from "react";

import {
  Bot,
  Code2,
  Eye,
  Plus,
  Search,
  Settings,
  MessageSquare,
  Sparkles,
  Send,
  Paperclip,
  Mic,
  Copy,
  Check,
  ChevronDown,
  PanelLeft,
  Layers3,
  Zap,
  FileCode2,
  Workflow,
  Braces,
  Share2,
} from "lucide-react";

type Mode =
  | "UI Component Builder"
  | "Architecture Diagrammer"
  | "JSON/API Spec Writer";

type Tab = "code" | "preview";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
}

interface PreviewArtifact {
  html: string;
  code: string;
  fileName: string;
}

const sampleCode = `import React from "react";

export default function LoginPage() {
  return (
    <div className="login-container">
      <h1>Welcome Back</h1>
      <p>Sign in to your account</p>
      <form>
        <input type="email" placeholder="Email address" />
        <input type="password" placeholder="Password" />
        <button type="submit">Sign In</button>
      </form>
    </div>
  );
}`;

function buildPreviewArtifact(prompt: string): PreviewArtifact {
  const request = prompt.toLowerCase();

  let title = "Welcome Back";
  let fileName = "LoginPage.html";

  let content = `
    <div class="card login-card">
      <div class="logo">DF</div>
      <h1>Welcome Back</h1>
      <p>Sign in to continue to your account.</p>
      <form>
        <label>Email Address</label>
        <input type="email" placeholder="you@example.com" required />
        <label>Password</label>
        <input type="password" placeholder="Enter your password" required />
        <button type="submit">Sign In</button>
      </form>
      <small>Don't have an account? Create one</small>
    </div>`;

  if (request.includes("dashboard")) {
    title = "Analytics Dashboard";
    fileName = "Dashboard.html";

    content = `
      <header class="page-header">
        <div>
          <h1>Analytics Dashboard</h1>
          <p>Welcome back! Here's your business overview.</p>
        </div>
        <button>+ Create Report</button>
      </header>

      <div class="cards">
        <div class="card">
          <p>Total Revenue</p>
          <h2>$24,500</h2>
          <span class="positive">+12.5% this month</span>
        </div>
        <div class="card">
          <p>Total Users</p>
          <h2>1,250</h2>
          <span class="positive">+8.2% this month</span>
        </div>
        <div class="card">
          <p>Total Orders</p>
          <h2>840</h2>
          <span class="positive">+5.4% this month</span>
        </div>
      </div>

      <div class="card activity">
        <h2>Recent Activity</h2>
        <div class="activity-row">New user registered <span>Just now</span></div>
        <div class="activity-row">Order #1024 completed <span>10 min ago</span></div>
        <div class="activity-row">Monthly report generated <span>1 hour ago</span></div>
        <div class="activity-row">New payment received <span>2 hours ago</span></div>
      </div>`;
  } else if (
    request.includes("register") ||
    request.includes("registration") ||
    request.includes("signup") ||
    request.includes("sign up")
  ) {
    title = "Create Account";
    fileName = "RegisterPage.html";

    content = `
      <div class="card login-card">
        <div class="logo">DF</div>
        <h1>Create Account</h1>
        <p>Join us today and get started.</p>
        <form>
          <label>Full Name</label>
          <input placeholder="Your full name" required />
          <label>Email Address</label>
          <input type="email" placeholder="you@example.com" required />
          <label>Password</label>
          <input type="password" placeholder="Create password" required />
          <label>Confirm Password</label>
          <input type="password" placeholder="Confirm password" required />
          <button type="submit">Create Account</button>
        </form>
        <small>Already have an account? Sign in</small>
      </div>`;
  } else if (request.includes("pricing")) {
    title = "Choose Your Plan";
    fileName = "PricingPage.html";

    content = `
      <div class="page-heading">
        <h1>Simple, Transparent Pricing</h1>
        <p>Choose the plan that works best for you.</p>
      </div>
      <div class="cards">
        <div class="card pricing-card">
          <h2>Starter</h2>
          <h1>$9 <small>/month</small></h1>
          <p>Perfect for individuals.</p>
          <ul>
            <li>Basic features</li>
            <li>Email support</li>
            <li>5 projects</li>
          </ul>
          <button>Choose Starter</button>
        </div>
        <div class="card pricing-card featured">
          <span class="tag">POPULAR</span>
          <h2>Professional</h2>
          <h1>$29 <small>/month</small></h1>
          <p>For growing businesses.</p>
          <ul>
            <li>All Starter features</li>
            <li>Priority support</li>
            <li>Unlimited projects</li>
          </ul>
          <button>Choose Professional</button>
        </div>
        <div class="card pricing-card">
          <h2>Enterprise</h2>
          <h1>$99 <small>/month</small></h1>
          <p>For larger teams.</p>
          <ul>
            <li>Advanced analytics</li>
            <li>Dedicated support</li>
            <li>Team collaboration</li>
          </ul>
          <button>Contact Sales</button>
        </div>
      </div>`;
  } else if (request.includes("portfolio")) {
    title = "My Portfolio";
    fileName = "Portfolio.html";

    content = `
      <div class="portfolio-hero">
        <span class="tag">AVAILABLE FOR WORK</span>
        <h1>Hi, I'm Alex Morgan</h1>
        <p>Full Stack Developer creating modern digital experiences.</p>
        <button>View My Projects</button>
      </div>
      <div class="card">
        <h2>About Me</h2>
        <p>I build responsive web applications using modern technologies.</p>
      </div>
      <h2>Featured Projects</h2>
      <div class="cards">
        <div class="card"><h3>Web Application</h3><p>Modern business platform.</p></div>
        <div class="card"><h3>Analytics Platform</h3><p>Interactive data dashboard.</p></div>
        <div class="card"><h3>E-commerce Store</h3><p>Online shopping experience.</p></div>
      </div>`;
  } else if (request.includes("contact")) {
    title = "Contact Us";
    fileName = "ContactPage.html";

    content = `
      <div class="card login-card">
        <h1>Get In Touch</h1>
        <p>We would love to hear from you.</p>
        <form>
          <label>Your Name</label>
          <input placeholder="Enter your name" required />
          <label>Email Address</label>
          <input type="email" placeholder="you@example.com" required />
          <label>Subject</label>
          <input placeholder="What is this about?" />
          <label>Message</label>
          <textarea placeholder="Write your message..." rows="4"></textarea>
          <button type="submit">Send Message</button>
        </form>
      </div>`;
  } else if (request.includes("product") || request.includes("landing")) {
    title = "Product Landing Page";
    fileName = "LandingPage.html";

    content = `
      <nav class="navigation">
        <strong>Nova<span>Tech</span></strong>
        <div>Home &nbsp; Features &nbsp; Pricing &nbsp; Contact</div>
      </nav>
      <div class="hero">
        <span class="tag">INTRODUCING NOVA</span>
        <h1>Build Something Amazing</h1>
        <p>Discover a smarter way to manage your work and grow your business.</p>
        <button>Get Started</button>
      </div>
      <div class="cards">
        <div class="card"><h3>Fast Performance</h3><p>Experience a smooth workflow.</p></div>
        <div class="card"><h3>Easy to Use</h3><p>Simple tools for everyone.</p></div>
        <div class="card"><h3>Secure Platform</h3><p>Your information stays protected.</p></div>
      </div>`;
  }

  const html = `<!DOCTYPE html>
<html>
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${title}</title>
<style>
* { box-sizing: border-box; }
body {
  margin: 0;
  padding: 30px;
  min-height: 100vh;
  font-family: Arial, Helvetica, sans-serif;
  background: #f1f5f9;
  color: #172033;
}
h1 { font-size: 28px; margin: 0 0 12px; }
h2 { margin-top: 0; }
p { color: #64748b; line-height: 1.6; }
.card {
  background: white;
  padding: 25px;
  border-radius: 14px;
  box-shadow: 0 5px 20px #00000010;
  margin-bottom: 18px;
}
.login-card {
  max-width: 440px;
  margin: 20px auto;
}
.logo {
  width: 48px;
  height: 48px;
  display: grid;
  place-items: center;
  background: #3478f6;
  color: white;
  font-weight: bold;
  border-radius: 12px;
  margin-bottom: 20px;
}
form { display: grid; gap: 12px; margin-top: 22px; }
label { font-size: 14px; font-weight: bold; }
input, textarea {
  width: 100%;
  padding: 13px;
  border: 1px solid #cbd5e1;
  border-radius: 8px;
  font-size: 14px;
  font-family: inherit;
}
button {
  border: 0;
  border-radius: 8px;
  padding: 14px 18px;
  background: #3478f6;
  color: white;
  font-weight: bold;
  cursor: pointer;
}
button:hover { background: #2462d2; }
.login-card button { margin-top: 8px; }
.login-card small {
  display: block;
  margin-top: 22px;
  text-align: center;
  color: #64748b;
}
.cards {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
  margin: 20px 0;
}
.cards .card { margin: 0; }
.cards h2 { font-size: 27px; }
.positive { color: #16a34a; font-size: 13px; }
.activity { margin-top: 25px; }
.activity-row {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 16px 0;
  border-bottom: 1px solid #e2e8f0;
}
.activity-row span { color: #94a3b8; font-size: 13px; }
.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 15px;
  flex-wrap: wrap;
}
.page-heading, .hero, .portfolio-hero {
  text-align: center;
  padding: 35px 10px;
}
.pricing-card { position: relative; }
.pricing-card h1 { margin: 20px 0; }
.pricing-card h1 small { font-size: 13px; color: #64748b; }
.pricing-card ul { line-height: 2.2; color: #475569; padding-left: 20px; }
.featured { border: 2px solid #3478f6; }
.tag {
  display: inline-block;
  background: #dbeafe;
  color: #1d4ed8;
  padding: 6px 10px;
  border-radius: 20px;
  font-size: 11px;
  font-weight: bold;
  margin-bottom: 15px;
}
.portfolio-hero h1, .hero h1 { font-size: 38px; }
.navigation {
  display: flex;
  justify-content: space-between;
  gap: 15px;
  align-items: center;
  padding: 15px 0 25px;
}
.navigation strong { font-size: 22px; }
.navigation strong span { color: #3478f6; }
@media(max-width: 600px) {
  body { padding: 16px; }
  .portfolio-hero h1, .hero h1 { font-size: 28px; }
  .activity-row { flex-direction: column; }
}
</style>
</head>
<body>
${content}
</body>
</html>`;

  return { html, code: html, fileName };
}

function createDemoResponse(prompt: string, mode: Mode): string {
  if (mode === "UI Component Builder") {
    return `I've prepared a demonstration interface for your request!

Your request:
${prompt}

The generated interface is now available in the Live Preview panel.

You can:
1. Open the Code tab to view the generated HTML and CSS.
2. Open Live Preview to see the design.
3. Copy the generated code using the copy button.

Note: This is a local template-based demonstration, not a real AI-generated response yet.`;
  }

  if (mode === "Architecture Diagrammer") {
    return `Application Architecture

Your request:
${prompt}

Proposed architecture:

1. Frontend
   Next.js + React + TypeScript

2. Backend
   Next.js API Routes

3. Authentication
   Authentication API

4. Database
   PostgreSQL

5. Deployment
   Vercel

Architecture flow:

User
  |
  v
Frontend
  |
  v
Backend API
  |
  v
Database

Status: Demonstration response.`;
  }

  return `API Specification

Your request:
${prompt}

Proposed API structure:

{
  "name": "DevForge API",
  "version": "1.0.0",
  "endpoints": [
    {
      "name": "Register User",
      "method": "POST",
      "path": "/api/auth/register"
    },
    {
      "name": "Login User",
      "method": "POST",
      "path": "/api/auth/login"
    }
  ],
  "response": {
    "success": true,
    "message": "Request processed"
  }
}

Status: Demonstration response.`;
}

export default function Home() {
  const [mode, setMode] = useState<Mode>("UI Component Builder");
  const [activeTab, setActiveTab] = useState<Tab>("preview");
  const [prompt, setPrompt] = useState("");
  const [isSharing, setIsSharing] = useState(false);
const [shareStatus, setShareStatus] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [chats, setChats] = useState<ChatSession[]>([]);
  const [activeChat, setActiveChat] = useState(-1);
  const [searchQuery, setSearchQuery] = useState("");
  const [copied, setCopied] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isThinking, setIsThinking] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const [generatedCode, setGeneratedCode] = useState(sampleCode);
  const [previewHtml, setPreviewHtml] = useState(
    buildPreviewArtifact("login").html
  );
  const [generatedFileName, setGeneratedFileName] =
    useState("LoginPage.html");

  const responseTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function loadSavedChats() {
      try {
        const supabase = createClient();
        const {
          data: { user },
          error: userError,
        } = await supabase.auth.getUser();

        if (userError) throw userError;
        if (!user) return;

        const { data: conversations, error: conversationsError } =
          await supabase
            .from("conversations")
            .select("id, title")
            .eq("user_id", user.id)
            .order("updated_at", { ascending: false });

        if (conversationsError) throw conversationsError;
        if (!conversations || conversations.length === 0) {
          if (isMounted) setChats([]);
          return;
        }

        const conversationIds = conversations.map((chat) => chat.id);

        const { data: savedMessages, error: messagesError } = await supabase
          .from("messages")
          .select("id, conversation_id, role, content, created_at")
          .eq("user_id", user.id)
          .in("conversation_id", conversationIds)
          .order("created_at", { ascending: true });

        if (messagesError) throw messagesError;

        const loadedChats: ChatSession[] = conversations.map((chat) => ({
          id: chat.id,
          title: chat.title,
          messages: (savedMessages ?? [])
            .filter((message) => message.conversation_id === chat.id)
            .map((message) => ({
              id: new Date(message.created_at).getTime(),
              role: message.role as "user" | "assistant",
              content: message.content,
            })),
        }));

        if (isMounted) setChats(loadedChats);
      } catch (error: unknown) {
        const details = error as {
          message?: string;
          code?: string;
          details?: string;
          hint?: string;
          status?: number;
        };

        console.error(
          "SAVED CHATS ERROR MESSAGE:",
          details?.message ?? String(error)
        );
        console.error("SAVED CHATS ERROR CODE:", details?.code ?? "N/A");
        console.error("SAVED CHATS ERROR DETAILS:", details?.details ?? "N/A");
        console.error("SAVED CHATS ERROR HINT:", details?.hint ?? "N/A");
        console.error("SAVED CHATS ERROR STATUS:", details?.status ?? "N/A");
      }
    }

    loadSavedChats();

    return () => {
      isMounted = false;
      if (responseTimer.current) {
        clearTimeout(responseTimer.current);
      }
    };
  }, []);

  function saveCurrentChat(updatedMessages: ChatMessage[]) {
    if (activeChat === -1) return;

    setChats((previous) =>
      previous.map((chat, index) =>
        index === activeChat
          ? { ...chat, messages: updatedMessages }
          : chat
      )
    );
  }

  function createNewChat() {
    if (responseTimer.current) {
      clearTimeout(responseTimer.current);
      responseTimer.current = null;
    }

    setMessages([]);
    setActiveChat(-1);
    setPrompt("");
    setIsThinking(false);
    setGeneratedCode(sampleCode);

    const defaultArtifact = buildPreviewArtifact("login");
    setPreviewHtml(defaultArtifact.html);
    setGeneratedFileName(defaultArtifact.fileName);
    setActiveTab("preview");
  }

  function openChat(index: number) {
    if (responseTimer.current) {
      clearTimeout(responseTimer.current);
      responseTimer.current = null;
    }

    setIsThinking(false);
    setActiveChat(index);
    setMessages(chats[index].messages);
    setPrompt("");
  }

 
 

async function sendMessage() {
  const trimmed = prompt.trim();

  if (!trimmed || isThinking) return;

  const userMessage: ChatMessage = {
    id: Date.now(),
    role: "user",
    content: trimmed,
  };

  const assistantMessageId = Date.now() + 1;
  const updatedMessages = [...messages, userMessage];

  setMessages(updatedMessages);
  setPrompt("");
  setIsThinking(true);

  let currentChatIndex = activeChat;
  let currentConversationId =
    activeChat >= 0 ? chats[activeChat]?.id ?? null : null;
  let currentUserId: string | null = null;
  let assistantResponse = "";

  // Show an empty assistant message while the response streams.
  const assistantPlaceholder: ChatMessage = {
    id: assistantMessageId,
    role: "assistant",
    content: "",
  };

  try {
    const supabase = createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;

    if (!user) {
      throw new Error("Please sign in again to save your conversations.");
    }

    currentUserId = user.id;

    // Create a new conversation if necessary.
    if (!currentConversationId) {
      const { data: newConversation, error: conversationError } =
        await supabase
          .from("conversations")
          .insert({
            user_id: user.id,
            title: trimmed.slice(0, 35),
          })
          .select("id")
          .single();

      if (conversationError) throw conversationError;

      if (!newConversation?.id) {
        throw new Error("Supabase did not return the new conversation ID.");
      }

      currentConversationId = newConversation.id;
      currentChatIndex = chats.length;

  const newChat: ChatSession = {
  id: currentConversationId ?? "",
  title: trimmed.slice(0, 35),
  messages: updatedMessages,
};
      setChats((previous) => [...previous, newChat]);
      setActiveChat(currentChatIndex);
    }

    // Save the user's message.
    const { error: userMessageError } = await supabase
      .from("messages")
      .insert({
        conversation_id: currentConversationId,
        user_id: user.id,
        role: "user",
        content: trimmed,
      });

    if (userMessageError) throw userMessageError;

    await supabase
      .from("conversations")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", currentConversationId)
      .eq("user_id", user.id);

    // Display the assistant message before streaming begins.
    setMessages([...updatedMessages, assistantPlaceholder]);

    // Request the streaming Gemini response.
    const response = await fetch("/api/generate", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        prompt: trimmed,
        mode,
      }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || "AI generation failed.");
    }

    if (!response.body) {
      throw new Error("The AI response stream is unavailable.");
    }

    const reader = response.body.getReader();
    const decoder = new TextDecoder();

    // Read each incoming piece of text from Gemini.
    while (true) {
      const { done, value } = await reader.read();

      if (done) break;

      assistantResponse += decoder.decode(value, { stream: true });

      setMessages([
        ...updatedMessages,
        {
          id: assistantMessageId,
          role: "assistant",
          content: assistantResponse,
        },
      ]);
    }

    assistantResponse += decoder.decode();

    if (!assistantResponse.trim()) {
      throw new Error("Gemini returned an empty response.");
    }

    // Remove Markdown code fences if Gemini includes them.
    let generatedContent = assistantResponse
      .replace(/^```html\s*/i, "")
      .replace(/^```json\s*/i, "")
      .replace(/^```\s*/i, "")
      .replace(/\s*```$/i, "")
      .trim();

    if (mode === "JSON/API Spec Writer") {
      let parsedJSON: unknown;

      try {
        parsedJSON = JSON.parse(generatedContent);
      } catch {
        throw new Error("Gemini returned invalid JSON. Please try again.");
      }

      generatedContent = JSON.stringify(parsedJSON, null, 2);

      setGeneratedCode(generatedContent);

      const escapedJSON = generatedContent
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;");

      setPreviewHtml(`
        <!DOCTYPE html>
        <html>
        <head>
          <meta charset="UTF-8">
          <meta name="viewport" content="width=device-width, initial-scale=1.0">
          <title>API Specification</title>
          <style>
            body {
              background: #0f172a;
              color: #e2e8f0;
              padding: 24px;
              font-family: Arial, sans-serif;
            }
            pre {
              white-space: pre-wrap;
              overflow-wrap: anywhere;
              background: #1e293b;
              padding: 20px;
              border-radius: 10px;
              line-height: 1.6;
            }
          </style>
        </head>
        <body>
          <h2>Generated API Specification</h2>
          <pre>${escapedJSON}</pre>
        </body>
        </html>
      `);

      setGeneratedFileName("APISpecification.json");
      setActiveTab("code");

      assistantResponse =
        "Your API specification has been generated successfully using Gemini AI. Open the Code tab to view your JSON specification.";
    } else {
      if (
        !generatedContent.toLowerCase().includes("<!doctype") &&
        !generatedContent.toLowerCase().includes("<html")
      ) {
        throw new Error("Gemini did not return a complete HTML document.");
      }

      setGeneratedCode(generatedContent);
      setPreviewHtml(generatedContent);

      setGeneratedFileName(
        mode === "Architecture Diagrammer"
          ? "ArchitectureDiagram.html"
          : "GeneratedComponent.html"
      );

      setActiveTab("preview");

      assistantResponse =
        mode === "Architecture Diagrammer"
          ? "Your architecture diagram has been generated successfully using Gemini AI! Open Live Preview to explore your system architecture."
          : "Your interface has been generated successfully using Gemini AI! Open the Code tab to view your HTML and CSS, or Live Preview to see your design.";
    }
    // Replace the streamed text with the final assistant message.
    setMessages([
      ...updatedMessages,
      {
        id: assistantMessageId,
        role: "assistant",
        content: assistantResponse,
      },
    ]);
  } catch (error) {
    console.error("Streaming or chat-saving error:", error);

    assistantResponse =
      error instanceof Error
        ? `Sorry, generation failed: ${error.message}`
        : "Sorry, something went wrong. Please try again.";

    setMessages([
      ...updatedMessages,
      {
        id: assistantMessageId,
        role: "assistant",
        content: assistantResponse,
      },
    ]);
  } finally {
    const finalMessages = [
      ...updatedMessages,
      {
        id: assistantMessageId,
        role: "assistant" as const,
        content: assistantResponse,
      },
    ];

    setMessages(finalMessages);

    if (currentChatIndex >= 0) {
      setChats((previous) =>
        previous.map((chat, index) =>
          index === currentChatIndex
            ? { ...chat, messages: finalMessages }
            : chat
        )
      );
    }

    // Save the final assistant message to Supabase.
    if (currentConversationId && currentUserId && assistantResponse) {
      try {
        const supabase = createClient();

        const { error: assistantSaveError } = await supabase
          .from("messages")
          .insert({
            conversation_id: currentConversationId,
            user_id: currentUserId,
            role: "assistant",
            content: assistantResponse,
          });

        if (assistantSaveError) {
          throw assistantSaveError;
        }
      } catch (saveError) {
        console.error("Unable to save assistant message:", saveError);
      }
    }

    setIsThinking(false);
  }
}

async function shareSnapshot() {
  if (isSharing) return;

  if (messages.length === 0) {
    alert("Please generate something before sharing.");
    return;
  }

  setIsSharing(true);
  setShareStatus("");

  try {
    const supabase = createClient();

    const {
      data: { user },
      error: userError,
    } = await supabase.auth.getUser();

    if (userError) throw userError;
    if (!user) throw new Error("Please sign in before sharing.");

    const snapshotContent = {
      mode,
      messages,
      generatedCode,
      previewHtml,
      generatedFileName,
      activeTab,
    };

    const { data, error } = await supabase
      .from("snapshots")
      .insert({
        user_id: user.id,
        title: chats[activeChat]?.title || "Shared Snapshot",
        content: snapshotContent,
        is_public: true,
      })
      .select("share_token")
      .single();

    if (error) throw error;

    const shareUrl =
      `${window.location.origin}/snapshot/${data.share_token}`;

    await navigator.clipboard.writeText(shareUrl);

    setShareStatus("Link copied successfully!");
  } catch (error) {
    console.error("Snapshot sharing error:", error);

    setShareStatus(
      error instanceof Error
        ? error.message
        : "Unable to share snapshot."
    );
  } finally {
    setIsSharing(false);
  }
}

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(generatedCode);
      setCopied(true);

      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Unable to copy code. Please copy it manually.");
    }
  }

  async function handleLogout() {
    setIsLoggingOut(true);

    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut();

      if (error) {
        throw error;
      }

      window.location.replace("/auth");
    } catch (error) {
      alert(
        error instanceof Error
          ? error.message
          : "Unable to sign out. Please try again."
      );
      setIsLoggingOut(false);
    }
  }

  const filteredChats = chats
    .map((chat, index) => ({ ...chat, index }))
    .filter((chat) =>
      chat.title.toLowerCase().includes(searchQuery.toLowerCase())
    )
    .reverse();

  return (
    <main className="workspace">
      {sidebarOpen && (
        <aside className="sidebar">
          <div className="brand">
            <div className="brand-icon">
              <Code2 size={23} />
            </div>
            <div>
              <h1>DevForge <span>AI</span></h1>
              <p>Engineering Workspace</p>
            </div>
          </div>

          <button className="new-chat-button" onClick={createNewChat}>
            <Plus size={18} />
            New conversation
          </button>

          <div className="sidebar-search">
            <Search size={16} />
            <input
              placeholder="Search conversations..."
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
            />
          </div>

          <div className="sidebar-section">
            <p className="section-heading">WORKSPACE</p>

            <button className="sidebar-link active">
              <MessageSquare size={17} />
              AI Chat
 
            </button>

            <button className="sidebar-link">
              <Layers3 size={17} />
              Artifacts
            </button>

            <button className="sidebar-link">
              <Workflow size={17} />
              Projects
            </button>
          </div>

          <div className="sidebar-section chat-history">
            <p className="section-heading">RECENT CONVERSATIONS</p>

            {filteredChats.map((chat) => (
              <button
                key={chat.index}
                className={`history-item ${
                  activeChat === chat.index ? "selected" : ""
                }`}
                onClick={() => openChat(chat.index)}
              >
                <MessageSquare size={15} />
                <span>{chat.title}</span>
              </button>
            ))}

            {filteredChats.length === 0 && (
              <p className="mode-description">No conversations found.</p>
            )}
          </div>

          <div className="sidebar-bottom">
            <div className="plan-card">
              <div className="plan-heading">
                <Zap size={16} />
                <span>Free Workspace</span>
              </div>

              <p>Gemini AI connected.</p>

              <div className="plan-progress">
                <div />
              </div>

              <small>Workspace setup</small>
            </div>

            <button className="sidebar-link">
              <Settings size={17} />
              Settings
            </button>

            <button
              className="profile"
              type="button"
              onClick={handleLogout}
              disabled={isLoggingOut}
              title="Sign out of DevForge AI"
              aria-label="Sign out of DevForge AI"
              style={{
                width: "100%",
                border: "none",
                background: "transparent",
                color: "inherit",
                cursor: isLoggingOut ? "wait" : "pointer",
                textAlign: "left",
                font: "inherit",
                display: "flex",
                alignItems: "center",
              }}
            >
              <div className="avatar">IK</div>
              <div className="profile-info">
                <strong>My Workspace</strong>
                <span>Developer account</span>
              </div>
              <span
                style={{
                  marginLeft: "auto",
                  fontSize: "12px",
                  color: "#a5a5b5",
                  whiteSpace: "nowrap",
                }}
              >
                {isLoggingOut ? "Signing out..." : "Sign Out"}
              </span>
            </button>
          </div>
        </aside>
      )}

      <section className="main-area">
        <header className="topbar">
          <div className="topbar-left">
            <button
              className="icon-button"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title="Toggle sidebar"
            >
              <PanelLeft size={19} />
            </button>

            <div className="breadcrumb">
              <span>Workspace</span>
              <span className="breadcrumb-separator">/</span>
              <strong>AI Chat</strong>
            </div>
          </div>

          <div className="topbar-right">
            <div className="connection-status">
              <span className="status-dot" />
              UI Preview
            </div>

            <button className="icon-button" title="Settings">
              <Settings size={19} />
            </button>

            <div className="top-avatar">IK</div>
          </div>
        </header>

        <div className="workspace-content">
          <section className="chat-panel">
            <div className="panel-header">
              <div>
                <h2>AI Assistant</h2>
                <p>Your engineering partner</p>
              </div>

              <span className="model-badge">
                <Sparkles size={13} />
                AI Workspace
              </span>
            </div>

            <div className="mode-container">
              <label>ASSISTANT MODE</label>

              <div className="mode-select-wrapper">
                <select
                  value={mode}
                  onChange={(event) =>
                    setMode(event.target.value as Mode)
                  }
                  className="mode-select"
                >
                  <option>UI Component Builder</option>
                  <option>Architecture Diagrammer</option>
                  <option>JSON/API Spec Writer</option>
                </select>

                <ChevronDown size={16} />
              </div>

              <p className="mode-description">
                {mode === "UI Component Builder" &&
                  "Generate modern interfaces and reusable components."}

                {mode === "Architecture Diagrammer" &&
                  "Design system architecture and technical diagrams."}

                {mode === "JSON/API Spec Writer" &&
                  "Create structured JSON and API specifications."}
              </p>
            </div>

            <div className="chat-messages">
              {messages.length === 0 ? (
                <div className="welcome-section">
                  <div className="welcome-icon">
                    <Sparkles size={28} />
                  </div>

                  <h2>What are we building today?</h2>

                  <p>
                    Describe your idea. DevForge AI will help you
                    turn it into code, diagrams and technical
                    specifications.
                  </p>

                  <div className="suggestions">
                    <button
                      onClick={() =>
                        setPrompt("Create a modern login page with React")
                      }
                    >
                      <Code2 size={17} />
                      <span>
                        <strong>Build a UI</strong>
                        <small>Create a modern login page</small>
                      </span>
                    </button>

                    <button
                      onClick={() =>
                        setPrompt(
                          "Design a scalable web application architecture"
                        )
                      }
                    >
                      <Workflow size={17} />
                      <span>
                        <strong>Design architecture</strong>
                        <small>Plan a scalable application</small>
                      </span>
                    </button>

                    <button
                      onClick={() =>
                        setPrompt("Write a REST API specification in JSON")
                      }
                    >
                      <Braces size={17} />
                      <span>
                        <strong>Write API specs</strong>
                        <small>Generate structured JSON</small>
                      </span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="message-list">
                  {messages.map((message) => (
                    <div
                      key={message.id}
                      className={`message ${
                        message.role === "user"
                          ? "user-message"
                          : "assistant-message"
                      }`}
                    >
                      <div className="message-avatar">
                        {message.role === "user"
                          ? "IK"
                          : <Bot size={18} />}
                      </div>

                      <div className="message-body">
                        <strong>
                          {message.role === "user"
                            ? "You"
                            : "DevForge AI"}
                        </strong>

                        <p style={{ whiteSpace: "pre-wrap" }}>
                          {message.content}
                        </p>
                      </div>
                    </div>
                  ))}

                  {isThinking && (
                    <div className="message assistant-message">
                      <div className="message-avatar">
                        <Bot size={18} />
                      </div>

                      <div className="message-body">
                        <strong>DevForge AI</strong>
                        <p>Thinking and preparing your response...</p>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            <div className="input-area">
              <div className="prompt-box">
                <textarea
                  value={prompt}
                  onChange={(event) => setPrompt(event.target.value)}
                  onKeyDown={(event) => {
                    if (
                      event.key === "Enter" &&
                      !event.shiftKey
                    ) {
                      event.preventDefault();
                      sendMessage();
                    }
                  }}
                  placeholder="Describe what you want to build..."
                  rows={2}
                />

                <div className="prompt-toolbar">
                  <div className="prompt-tools">
                    <button
                      title="Attach file coming soon"
                      className="tool-button"
                      type="button"
                    >
                      <Paperclip size={17} />
                    </button>

                    <button
                      title="Voice input coming soon"
                      className="tool-button"
                      type="button"
                    >
                      <Mic size={17} />
                    </button>
                  </div>

                  <button
                    className="send-button"
                    onClick={sendMessage}
                    disabled={!prompt.trim() || isThinking}
                    title="Send message"
                  >
                    <Send size={17} />
                  </button>
                </div>
              </div>

              <p className="input-footer">
                <Sparkles size={12} />
               Powered by Gemini AI · UI generation enabled.
              </p>
            </div>
          </section>

          <section className="preview-panel">
            <div className="preview-header">
              <div className="preview-title">
                <div className="preview-icon">
                  <FileCode2 size={18} />
                </div>

                <div>
                  <h2>Live Preview</h2>
                  <p>Generated workspace output</p>
                </div>
              </div>

             <button
  className="icon-button"
  onClick={shareSnapshot}
  disabled={isSharing || messages.length === 0}
  title="Share Snapshot"
  style={{ width: "auto", padding: "0 12px" }}
>
  <Share2 size={16} />
  {isSharing ? "Sharing..." : "Share"}
</button>
            </div>

            {shareStatus && (
  <p style={{ padding: "8px 16px", fontSize: "13px" }}>
    {shareStatus}
  </p>
)}

            <div className="preview-tabs">
              <button
                className={
                  activeTab === "code"
                    ? "tab active-tab"
                    : "tab"
                }
                onClick={() => setActiveTab("code")}
              >
                <Code2 size={15} />
                Code
              </button>

              <button
                className={
                  activeTab === "preview"
                    ? "tab active-tab"
                    : "tab"
                }
                onClick={() => setActiveTab("preview")}
              >
                <Eye size={15} />
                Live Preview
              </button>

              <div className="tab-actions">
                <button
                  className="icon-button small"
                  onClick={copyCode}
                  title="Copy generated code"
                >
                  {copied
                    ? <Check size={16} />
                    : <Copy size={16} />}
                </button>
              </div>
            </div>

            {activeTab === "code" ? (
              <div className="code-view">
                <div className="code-toolbar">
                  <div>
                    <span className="file-dot" />
                    <span>{generatedFileName}</span>
                  </div>

                  <span className="language-label">HTML</span>
                </div>

                <pre>
                  <code>{generatedCode}</code>
                </pre>
              </div>
            ) : (
              <div className="live-preview">
                <div className="browser-toolbar">
                  <div className="browser-dots">
                    <span />
                    <span />
                    <span />
                  </div>

                  <div className="browser-address">
                    <span>localhost:3000/preview</span>
                  </div>
                </div>

                <iframe
                  title="Generated Live Preview"
                  srcDoc={previewHtml}
                  sandbox="allow-forms"
                  style={{
                    width: "100%",
                    height: "100%",
                    minHeight: "400px",
                    border: "none",
                    background: "#f1f5f9",
                  }}
                />
              </div>
            )}

            <div className="preview-footer">
              <div className="preview-footer-left">
                <span className="status-dot" />
              {generatedFileName === "LoginPage.html"
  ? "Demo output"
  : "Gemini AI output"}
              </div>

              <span>HTML / CSS Preview</span>
            </div>
          </section>
        </div>

        <footer className="workspace-footer">
          <div>
            <span className="footer-brand-dot" />
            DevForge AI
            <span className="footer-separator">|</span>
            Engineering Workspace
          </div>

          <div>
            <span>Version 1.0</span>
            <span className="footer-separator">|</span>
            <span>Development Mode</span>
          </div>
        </footer>
      </section>
    </main>
  );
}
