
"use client";

import React from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Bot, GitBranch, ShieldCheck, ArrowRight, Zap } from "lucide-react";
import { AuroraBackground } from "@/components/ui/aurora-background";
import { BentoGrid, BentoGridItem } from "@/components/ui/bento-grid";
import { Meteors } from "@/components/ui/meteors";
import { Skeleton } from "@/components/ui/skeleton";

const BentoCardSkeleton = () => (
  <div className="flex flex-1 w-full h-full min-h-[6rem] rounded-xl bg-gradient-to-br from-neutral-800 to-neutral-900"></div>
);

const items = [
  {
    title: "AI Ticket Triage",
    description: "Automatically categorizes and prioritizes tickets the moment they arrive using Genkit.",
    header: <BentoCardSkeleton />,
    icon: <Bot className="h-4 w-4 text-neutral-500" />,
    className: "md:col-span-2",
  },
  {
    title: "Agentic Workflows",
    description: "AI plans steps, uses tools like KB search, and drafts replies with citations.",
    header: <BentoCardSkeleton />,
    icon: <GitBranch className="h-4 w-4 text-neutral-500" />,
    className: "md:col-span-1",
  },
  {
    title: "Instant Drafts",
    description: "Generates context-aware draft replies for human agents to review and send.",
    header: <BentoCardSkeleton />,
    icon: <Zap className="h-4 w-4 text-neutral-500" />,
    className: "md:col-span-1",
  },
  {
    title: "Secure & Extensible",
    description:
      "Built with role-based access control on a modern Next.js stack for ultimate customization.",
    header: <BentoCardSkeleton />,
    icon: <ShieldCheck className="h-4 w-4 text-neutral-500" />,
    className: "md:col-span-2",
  },
];


export default function LandingPage() {
  return (
    <AuroraBackground>
      <div className="relative z-20 min-h-screen w-full bg-transparent font-body text-foreground">
        
        {/* Header */}
        <header className="flex items-center justify-between p-4 md:p-6">
          <Link href="/" className="flex items-center gap-2">
              <div className="bg-primary rounded-lg h-7 w-7 flex items-center justify-center">
                  <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-primary-foreground"><path d="m12 3-8 4.5v9l8 4.5 8-4.5v-9L12 3z"/><path d="m22 7-8.2 4.5"/><path d="m12 12.5V22"/><path d="m12 12.5 2 7.5"/><path d="m16.5 4.5-8.3 4.6"/><path d="M2 7.5l8.1 4.5"/></svg>
              </div>
              <h1 className="text-xl font-bold font-headline">SwiftBoard</h1>
          </Link>
          <div className="flex items-center gap-2">
            <Button asChild variant="ghost" size="sm">
              <Link href="/login">Login</Link>
            </Button>
            <Button asChild variant="default" size="sm">
              <Link href="/register">Get Started</Link>
            </Button>
          </div>
        </header>

        <main className="relative z-10 flex flex-col items-center justify-center p-4">
          {/* Hero Section */}
          <section className="text-center py-20 md:py-32">
              <h1 className="text-5xl md:text-7xl font-bold font-headline text-primary-foreground mb-4 title-animation">
                  Build Your Agentic AI Helpdesk
              </h1>
              <p className="max-w-3xl mx-auto text-lg text-muted-foreground mb-8 fade-in-animation">
                  SwiftBoard is a fully-featured, AI-powered support platform built on a modern, extensible stack. Go from idea to production-ready helpdesk in record time.
              </p>
              <div className="flex justify-center items-center gap-4 fade-in-animation">
                  <Button asChild size="lg">
                      <Link href="/dashboard">
                          Launch Dashboard
                          <ArrowRight className="ml-2"/>
                      </Link>
                  </Button>
              </div>
          </section>

          {/* Bento Grid Features Section */}
          <section className="w-full max-w-6xl mx-auto py-16 md:py-24">
             <h2 className="text-3xl md:text-4xl font-bold font-headline text-center mb-12 title-animation">A Truly Agentic Workflow</h2>
             <BentoGrid className="max-w-4xl mx-auto">
                {items.map((item, i) => (
                    <BentoGridItem
                    key={i}
                    title={item.title}
                    description={item.description}
                    header={item.header}
                    icon={item.icon}
                    className={item.className}
                    />
                ))}
             </BentoGrid>
          </section>

          {/* CTA Section */}
          <section className="w-full max-w-4xl mx-auto py-16 md:py-24 text-center">
            <div className="relative">
              <div className="relative p-8 bg-gray-900/50 rounded-2xl shadow-2xl border border-primary/20 backdrop-blur-sm overflow-hidden">
                <Meteors number={20} />
                <h2 className="text-3xl font-bold font-headline mb-4 text-primary-foreground">Ready to Build?</h2>
                <p className="text-muted-foreground mb-8 max-w-xl mx-auto">
                    Get started today and deploy your own AI-powered helpdesk in minutes. No credit card required.
                </p>
                 <Button asChild size="lg">
                    <Link href="/register">
                        Get Started for Free
                        <ArrowRight className="ml-2"/>
                    </Link>
                </Button>
              </div>
            </div>
          </section>

        </main>

        <footer className="relative z-10 text-center p-6 border-t border-primary/20 mt-20">
          <div className="flex justify-center items-center gap-6 text-sm text-muted-foreground">
              <Link href="/login" className="hover:text-primary-foreground">Login</Link>
              <Link href="/register" className="hover:text-primary-foreground">Register</Link>
          </div>
          <p className="mt-4 text-xs text-muted-foreground">&copy; {new Date().getFullYear()} SwiftBoard. All rights reserved.</p>
        </footer>
      </div>
    </AuroraBackground>
  );
}
