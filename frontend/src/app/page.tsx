"use client";

import React from "react";
import Link from "next/link";
import { ArrowRight, Bot, BarChart3, ShieldCheck, Sparkles, TrendingUp } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";

export default function LandingPage() {
  // Wire up CSS scroll-reveal: add .is-visible when element enters viewport
  React.useEffect(() => {
    const targets = document.querySelectorAll<HTMLElement>(".scroll-reveal");

    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("is-visible");
            // Stop observing once revealed — no re-play needed
            observer.unobserve(entry.target);
          }
        });
      },
      {
        threshold: 0.12,   // trigger when 12% of element is in view
        rootMargin: "0px 0px -40px 0px", // slight bottom offset for elegance
      }
    );

    targets.forEach((el) => observer.observe(el));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="min-h-screen flex flex-col relative animated-gradient">
      {/* Subtle Background Glows */}
      <div className="absolute top-[-10%] left-[-10%] w-[50%] aspect-square rounded-full bg-indigo-500/10 blur-[120px] pointer-events-none select-none" />
      <div className="absolute bottom-[-10%] right-[-10%] w-[50%] aspect-square rounded-full bg-violet-500/10 blur-[120px] pointer-events-none select-none" />

      {/* Top Navbar - Sticky */}
      <header className="sticky top-0 z-50 h-20 flex items-center justify-between px-6 md:px-12 max-w-7xl w-full mx-auto border-b border-white/5 select-none backdrop-blur-md bg-slate-950/80">
        <Link href="/" className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
            <TrendingUp className="w-5 h-5 text-white" />
          </div>
          <span className="font-bold text-lg text-slate-100 tracking-tight">
            InsightFlow<span className="text-indigo-500">.</span>
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-8 text-sm font-semibold text-slate-400">
          <a href="#features" className="hover:text-slate-200 transition-colors">Features</a>
          <a href="#pricing" className="hover:text-slate-200 transition-colors">Pricing</a>
          <a href="#about" className="hover:text-slate-200 transition-colors">Platform</a>
        </div>

        <div className="flex items-center gap-4">
          <Link href="/sign-in">
            <Button variant="ghost" size="sm" className="text-slate-300">
              Sign In
            </Button>
          </Link>
          <Link href="/sign-up">
            <Button size="sm">
              Get Started
            </Button>
          </Link>
        </div>
      </header>

      <main className="flex-1 w-full flex flex-col items-center relative z-10">
        {/* Hero Section */}
        <section className="min-h-[calc(100vh-5rem)] max-w-7xl w-full mx-auto px-6 md:px-12 py-12 md:py-20 flex flex-col items-center justify-center text-center">
          <div className="flex flex-col items-center gap-8 max-w-3xl">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/30 text-indigo-400 text-xs font-semibold select-none animate-fade-in-up">
              <Sparkles className="w-3.5 h-3.5" />
              <span>Introducing InsightFlow AI Command Center</span>
            </div>

            {/* Heading Title */}
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-extrabold tracking-tight text-slate-100 leading-[1.15] animate-fade-in-up [animation-delay:150ms]">
              Transform Your Raw Data Into{" "}
              <span className="gradient-text">Decision Intelligence.</span>
            </h1>

            {/* Subtitle */}
            <p className="text-sm sm:text-base md:text-lg text-slate-400 font-medium leading-relaxed max-w-2xl animate-fade-in-up [animation-delay:300ms]">
              InsightFlow is the SaaS command center designed for business leaders.
              Upload your CSV tables or PDF documents, auto-generate interactive charts,
              and query context via cited conversational RAG AI.
            </p>

            {/* Call to Actions */}
            <div className="flex flex-col sm:flex-row gap-4 w-full sm:w-auto mt-2 animate-fade-in-up [animation-delay:450ms]">
              <Link href="/sign-up" className="w-full sm:w-auto">
                <Button size="lg" className="w-full sm:w-auto group" rightIcon={<ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />}>
                  Start Analyzing Free
                </Button>
              </Link>
              <a href="#features" className="w-full sm:w-auto">
                <Button variant="outline" size="lg" className="w-full sm:w-auto border-slate-800 text-slate-300">
                  Explore Features
                </Button>
              </a>
            </div>
          </div>
        </section>

        {/* Feature Highlights Grid */}
        <section id="features" className="max-w-7xl w-full mx-auto px-6 md:px-12 py-24 md:py-32 scroll-mt-20 w-full border-t border-white/5 my-12">
          <div className="flex flex-col items-center text-center gap-3 mb-20 select-none">
            <span className="text-xs font-bold text-indigo-400 uppercase tracking-widest px-3 py-1 rounded-full bg-indigo-500/10 border border-indigo-500/20">
              Built for Enterprise Decision Makers
            </span>
            <h2 className="text-3xl md:text-4xl font-extrabold text-slate-100 tracking-tight mt-2">
              Next-Gen Business Intelligence Features
            </h2>
            <p className="text-slate-400 text-sm max-w-xl font-medium">
              Powerful analytics, RAG conversational assistance, and enterprise security integrated into one workflow.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-stretch">

            {/* Card 1 — Analytics */}
            <Card hoverEffect className="p-8 flex flex-col items-center h-full scroll-reveal">
              {/* Icon */}
              <div className="w-20 h-20 rounded-3xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center mb-8 shadow-xl shadow-indigo-500/10 flex-shrink-0">
                <BarChart3 className="w-10 h-10 text-indigo-400" />
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold text-slate-100 tracking-tight mb-4 text-center leading-snug">
                Automated Statistical<br />Analytics
              </h3>

              {/* Subtitle */}
              <p className="text-slate-400 text-sm leading-relaxed text-center mb-8 max-w-xs">
                Drop any file and instantly receive descriptive stats, correlation matrices, and outlier detection — zero configuration.
              </p>

              {/* Feature list */}
              <ul className="w-full border-t border-white/5 pt-6 mt-auto flex flex-col gap-3">
                {[
                  "Auto-generate bar, line & scatter charts",
                  "Correlation tables & statistical summaries",
                  "Outlier flagging with confidence intervals",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-300">
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-indigo-400" fill="none" viewBox="0 0 12 12">
                        <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Card>

            {/* Card 2 — RAG Chat */}
            <Card hoverEffect className="p-8 flex flex-col items-center h-full scroll-reveal scroll-reveal-delay-1">
              {/* Icon */}
              <div className="w-20 h-20 rounded-3xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center mb-8 shadow-xl shadow-violet-500/10 flex-shrink-0">
                <Bot className="w-10 h-10 text-violet-400" />
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold text-slate-100 tracking-tight mb-4 text-center leading-snug">
                Conversational<br />RAG AI Chat
              </h3>

              {/* Subtitle */}
              <p className="text-slate-400 text-sm leading-relaxed text-center mb-8 max-w-xs">
                Ask natural-language questions about your uploaded documents and receive cited, context-grounded answers in real time.
              </p>

              {/* Feature list */}
              <ul className="w-full border-t border-white/5 pt-6 mt-auto flex flex-col gap-3">
                {[
                  "Pinecone-powered vector embeddings",
                  "Streaming replies with source citations",
                  "Multi-document context across workspaces",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-300">
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-violet-500/20 border border-violet-500/30 flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-violet-400" fill="none" viewBox="0 0 12 12">
                        <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Card>

            {/* Card 3 — Security */}
            <Card hoverEffect className="p-8 flex flex-col items-center h-full scroll-reveal scroll-reveal-delay-2">
              {/* Icon */}
              <div className="w-20 h-20 rounded-3xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-8 shadow-xl shadow-emerald-500/10 flex-shrink-0">
                <ShieldCheck className="w-10 h-10 text-emerald-400" />
              </div>

              {/* Title */}
              <h3 className="text-2xl font-bold text-slate-100 tracking-tight mb-4 text-center leading-snug">
                Enterprise Security<br />Controls
              </h3>

              {/* Subtitle */}
              <p className="text-slate-400 text-sm leading-relaxed text-center mb-8 max-w-xs">
                Role-based access control, row-level security, and full audit trails keep sensitive business data protected at every layer.
              </p>

              {/* Feature list */}
              <ul className="w-full border-t border-white/5 pt-6 mt-auto flex flex-col gap-3">
                {[
                  "RBAC with granular permission scopes",
                  "MFA enforcement & session timeouts",
                  "Immutable audit logs & impersonation tracking",
                ].map((item) => (
                  <li key={item} className="flex items-start gap-3 text-sm text-slate-300">
                    <span className="mt-0.5 w-5 h-5 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
                      <svg className="w-3 h-3 text-emerald-400" fill="none" viewBox="0 0 12 12">
                        <path d="M2 6l3 3 5-5" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"/>
                      </svg>
                    </span>
                    {item}
                  </li>
                ))}
              </ul>
            </Card>

          </div>

        </section>

        {/* Aggregate Stats Section */}
        <section className="max-w-7xl w-full mx-auto px-6 md:px-12 py-16 border border-white/5 grid grid-cols-1 sm:grid-cols-3 gap-12 select-none bg-slate-950/40 backdrop-blur-md mt-12 mb-28 rounded-3xl shadow-2xl scroll-reveal">
          <div className="flex flex-col gap-2 items-center text-center">
            <span className="text-5xl font-extrabold text-indigo-400 font-mono tracking-tight">10K+</span>
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Active Tenants</span>
          </div>
          <div className="flex flex-col gap-2 items-center text-center">
            <span className="text-5xl font-extrabold text-indigo-400 font-mono tracking-tight">1.2M+</span>
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Reports Processed</span>
          </div>
          <div className="flex flex-col gap-2 items-center text-center">
            <span className="text-5xl font-extrabold text-indigo-400 font-mono tracking-tight">99.9%</span>
            <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">Uptime SLA</span>
          </div>
        </section>
      </main>

      {/* Footer - always at bottom of page content */}
      <footer className="py-16 md:py-24 border-t border-white/10 relative z-10 select-none bg-slate-950/80">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col items-center justify-center gap-10 text-center">
          {/* Brand & Tagline */}
          <div className="flex flex-col items-center gap-3">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <TrendingUp className="w-5 h-5 text-white" />
              </div>
              <span className="font-bold text-xl text-slate-100 tracking-tight">
                InsightFlow<span className="text-indigo-500">.</span>
              </span>
            </div>
            <p className="text-slate-400 text-xs md:text-sm font-medium max-w-md">
              Next-generation automated business intelligence and conversational RAG platform.
            </p>
          </div>

          {/* Navigation Links */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-sm font-semibold text-slate-300">
            <a href="#features" className="hover:text-indigo-400 transition-colors">Features</a>
            <a href="#pricing" className="hover:text-indigo-400 transition-colors">Platform</a>
            <a href="#" className="hover:text-indigo-400 transition-colors">Terms of Service</a>
            <a href="#" className="hover:text-indigo-400 transition-colors">Privacy Policy</a>
          </div>

          {/* Centered Divider & Copyright */}
          <div className="w-full max-w-4xl border-t border-white/10 pt-8 mt-2 flex flex-col items-center justify-center">
            <p className="text-slate-400 text-xs md:text-sm font-medium text-center tracking-wide">
              &copy; 2026 InsightFlow. All rights reserved.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}
