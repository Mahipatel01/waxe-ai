
"use client";

import { UserNav } from "@/components/user-nav";
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
  SidebarTrigger,
} from "@/components/ui/sidebar";
import { Home, Settings, FileText, BarChart2, BookOpen } from "lucide-react";
import { SidebarMenu, SidebarMenuItem, SidebarMenuButton } from "@/components/ui/sidebar";
import { useAuth } from "@/hooks/use-auth";
import { useRouter } from "next/navigation";
import React from "react";


export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const { user, isLoading, logout } = useAuth();
  const router = useRouter();
  
  React.useEffect(() => {
    if (!isLoading && !user) {
      router.push('/login');
    }
  }, [isLoading, user, router]);

  if (isLoading || !user) {
    return (
       <div className="flex min-h-screen w-full items-center justify-center">
        <div className="h-16 w-16 animate-spin rounded-full border-4 border-dashed border-primary"></div>
      </div>
    )
  }
  
  const isAdmin = user?.role === 'admin';
  const isAgent = user?.role === 'agent';

  return (
    <SidebarProvider>
      <Sidebar>
        <SidebarHeader>
        <div className="flex items-center gap-2">
            <div className="bg-primary rounded-lg h-7 w-7 flex items-center justify-center">
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className="h-5 w-5 text-primary-foreground"><path d="m12 3-8 4.5v9l8 4.5 8-4.5v-9L12 3z"/><path d="m22 7-8.2 4.5"/><path d="m12 12.5V22"/><path d="m12 12.5 2 7.5"/><path d="m16.5 4.5-8.3 4.6"/><path d="M2 7.5l8.1 4.5"/></svg>
            </div>
            <h1 className="text-xl font-bold">SwiftBoard</h1>
          </div>
        </SidebarHeader>
        <SidebarContent>
        <SidebarMenu>
            {(isAdmin || isAgent) && (
                <SidebarMenuItem>
                <SidebarMenuButton href="/dashboard" tooltip="Dashboard">
                    <Home />
                    <span>Dashboard</span>
                </SidebarMenuButton>
                </SidebarMenuItem>
            )}
            <SidebarMenuItem>
              <SidebarMenuButton href="/dashboard/tickets" tooltip="Tickets">
                <FileText />
                <span>Tickets</span>
              </SidebarMenuButton>
            </SidebarMenuItem>
            {isAdmin && (
               <SidebarMenuItem>
                <SidebarMenuButton href="/dashboard/kb" tooltip="Knowledge Base">
                  <BookOpen />
                  <span>Knowledge Base</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
             {(isAdmin || isAgent) && (
                <SidebarMenuItem>
                <SidebarMenuButton href="/dashboard/audit" tooltip="Audit Logs">
                    <BarChart2 />
                    <span>Audit Logs</span>
                </SidebarMenuButton>
                </SidebarMenuItem>
             )}
             {isAdmin && (
              <SidebarMenuItem>
                <SidebarMenuButton href="/dashboard/settings" tooltip="Settings">
                  <Settings />
                  <span>Settings</span>
                </SidebarMenuButton>
              </SidebarMenuItem>
            )}
          </SidebarMenu>
        </SidebarContent>
      </Sidebar>
      <SidebarInset>
        <div className="flex flex-col">
          <div className="border-b">
            <div className="flex h-16 items-center px-4">
              <SidebarTrigger className="md:hidden" />
              <div className="ml-auto flex items-center space-x-4">
                <UserNav />
              </div>
            </div>
          </div>
          <div className="flex-1 space-y-4 p-8 pt-6">
            {children}
          </div>
        </div>
      </SidebarInset>
    </SidebarProvider>
  );
}
