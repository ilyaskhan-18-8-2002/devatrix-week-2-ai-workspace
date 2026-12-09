
"use client";

import { useState } from "react";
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
  Trash2,
} from "lucide-react";

type Mode = "UI Component Builder" | "Architecture Diagrammer" | "JSON/API Spec Writer";
type Tab = "code" | "preview";

interface ChatMessage {
  id: number;
  role: "user" | "assistant";
  content: string;
}

const initialChats = [
  "Create a modern login page",
  "React dashboard design",
  "REST API architecture",
];

const sampleCode = `import React from "react";

export default function LoginPage() {
  return (
    <div className="login-container">
      <h1>Welcome Back</h1>
      <p>Sign in to your account</p>

      <form>
        <input
          type="email"
          placeholder="Email address"
        />

        <input
          type="password"
          placeholder="Password"
        />

        <button type="submit">
          Sign In
        </button>
      </form>
    </div>
  );
}`;

export default function Home() {
  const [mode, setMode] = useState<Mode>("UI Component Builder");
  const [activeTab, setActiveTab] = useState<Tab>("preview");
  const [prompt, setPrompt] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeChat, setActiveChat] = useState("New conversation");
  const [chats, setChats] = useState(initialChats);
  const [copied, setCopied] = useState(false);
  const [sidebarOpen, setSidebarOpen] = useState(true);

  function createNewChat() {
    setMessages([]);
    setActiveChat("New conversation");
    setPrompt("");
  }

  function sendMessage() {
    const trimmed = prompt.trim();

    if (!trimmed) return;

    const newMessage: ChatMessage = {
      id: Date.now(),
      role: "user",
      content: trimmed,
    };

    setMessages((previous) => [...previous, newMessage]);

    if (activeChat === "New conversation") {
      setActiveChat(trimmed.slice(0, 30));
      setChats((previous) => [trimmed.slice(0, 30), ...previous]);
    }

    setPrompt("");
  }

  async function copyCode() {
    try {
      await navigator.clipboard.writeText(sampleCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      alert("Unable to copy code. Please select and copy it manually.");
    }
  }

  return (
    <main className="workspace">

      {/* LEFT SIDEBAR */}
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
            <input placeholder="Search conversations..." />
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

            {chats.map((chat, index) => (
              <button
                key={index}
                className={`history-item ${
                  activeChat === chat ? "selected" : ""
                }`}
                onClick={() => {
                  setActiveChat(chat);
                  setMessages([]);
                }}
              >
                <MessageSquare size={15} />
                <span>{chat}</span>
              </button>
            ))}
          </div>

          <div className="sidebar-bottom">
            <div className="plan-card">
              <div className="plan-heading">
                <Zap size={16} />
                <span>Free Workspace</span>
              </div>
              <p>AI integration coming soon.</p>
              <div className="plan-progress">
                <div />
              </div>
              <small>Workspace setup</small>
            </div>

            <button className="sidebar-link">
              <Settings size={17} />
              Settings
            </button>

            <div className="profile">
              <div className="avatar">IK</div>
              <div className="profile-info">
                <strong>My Workspace</strong>
                <span>Developer account</span>
              </div>
              <ChevronDown size={16} />
            </div>
          </div>
        </aside>
      )}

      {/* MAIN CONTENT */}
      <section className="main-area">

        {/* TOP HEADER */}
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

        {/* THREE PANEL CONTENT */}
        <div className="workspace-content">

          {/* CENTER CHAT PANEL */}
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
                        setPrompt("Design a scalable web application architecture")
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
                        {message.role === "user" ? "IK" : <Bot size={18} />}
                      </div>

                      <div className="message-body">
                        <strong>
                          {message.role === "user" ? "You" : "DevForge AI"}
                        </strong>
                        <p>{message.content}</p>
                      </div>
                    </div>
                  ))}

                  <div className="connection-notice">
                    <Sparkles size={17} />
                    <div>
                      <strong>Your prompt is ready!</strong>
                      <p>
                        Gemini streaming will be connected in the next
                        development stage. No AI response has been generated yet.
                      </p>
                    </div>
                  </div>
                </div>
              )}

            </div>

            {/* MESSAGE INPUT */}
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
                    <button title="Attach file" className="tool-button">
                      <Paperclip size={17} />
                    </button>
                    <button title="Voice input coming soon" className="tool-button">
                      <Mic size={17} />
                    </button>
                  </div>

                  <button
                    className="send-button"
                    onClick={sendMessage}
                    disabled={!prompt.trim()}
                    title="Send message"
                  >
                    <Send size={17} />
                  </button>
                </div>
              </div>

              <p className="input-footer">
                <Sparkles size={12} />
                AI integration will be enabled after backend setup.
              </p>
            </div>
          </section>

          {/* RIGHT PREVIEW PANEL */}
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

              <button className="icon-button" title="Preview options">
                <Settings size={18} />
              </button>
            </div>

            {/* PREVIEW TABS */}
            <div className="preview-tabs">
              <button
                className={activeTab === "code" ? "tab active-tab" : "tab"}
                onClick={() => setActiveTab("code")}
              >
                <Code2 size={15} />
                Code
              </button>

              <button
                className={activeTab === "preview" ? "tab active-tab" : "tab"}
                onClick={() => setActiveTab("preview")}
              >
                <Eye size={15} />
                Live Preview
              </button>

              <div className="tab-actions">
                <button
                  className="icon-button small"
                  onClick={copyCode}
                  title="Copy sample code"
                >
                  {copied ? <Check size={16} /> : <Copy size={16} />}
                </button>
              </div>
            </div>

            {/* CODE VIEW */}
            {activeTab === "code" ? (
              <div className="code-view">
                <div className="code-toolbar">
                  <div>
                    <span className="file-dot" />
                    <span>LoginPage.tsx</span>
                  </div>
                  <span className="language-label">TSX</span>
                </div>

                <pre>
                  <code>{sampleCode}</code>
                </pre>
              </div>
            ) : (
              /* DEMO LIVE PREVIEW */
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

                <div className="demo-page">
                  <div className="demo-login-card">
                    <div className="demo-logo">
                      <Code2 size={25} />
                    </div>

                    <h2>Welcome Back</h2>
                    <p>Sign in to continue to your account</p>

                    <form onSubmit={(event) => event.preventDefault()}>
                      <label>Email Address</label>
                      <input
                        type="email"
                        placeholder="you@example.com"
                      />

                      <label>Password</label>
                      <input
                        type="password"
                        placeholder="Enter your password"
                      />

                      <button type="button">Sign In</button>
                    </form>

                    <small>Demo preview · Not connected to authentication</small>
                  </div>
                </div>
              </div>
            )}

            {/* PREVIEW FOOTER */}
            <div className="preview-footer">
              <div className="preview-footer-left">
                <span className="status-dot" />
                Demo output
              </div>
              <span>HTML / CSS Preview</span>
            </div>

          </section>
        </div>

        {/* BOTTOM FOOTER */}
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
