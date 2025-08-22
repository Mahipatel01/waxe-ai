
'use client';

import React from 'react';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import { Users, Package, CheckCheck, Clock } from "lucide-react";
import { useAuth } from '@/hooks/use-auth';
import type { Ticket, User } from '@/lib/mock-data';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';

export default function Dashboard() {
    const { token } = useAuth();
    const [tickets, setTickets] = React.useState<Ticket[]>([]);
    const [users, setUsers] = React.useState<Omit<User, 'password_hash'>[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [avgResponseTime, setAvgResponseTime] = React.useState("...");
    const { toast } = useToast();

     const fetchData = React.useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        try {
            const [ticketsResponse, usersResponse] = await Promise.all([
                fetch('/api/tickets', { headers: { 'Authorization': `Bearer ${token}` } }),
                fetch('/api/users', { headers: { 'Authorization': `Bearer ${token}` } }),
            ]);
            
            if (!ticketsResponse.ok) {
                const errorData = await ticketsResponse.json();
                throw new Error(errorData.message || 'Failed to fetch tickets');
            }
             if (!usersResponse.ok) {
                const errorData = await usersResponse.json();
                throw new Error(errorData.message || 'Failed to fetch users');
            }

            const ticketsData = await ticketsResponse.json();
            const usersData = await usersResponse.json();
            
            setTickets(ticketsData);
            setUsers(usersData);

        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Failed to load dashboard data',
                description: error.message
            });
        } finally {
            setIsLoading(false);
        }
    }, [token, toast]);

    React.useEffect(() => {
        if (token) {
            fetchData();
        }
    }, [fetchData, token]);

    React.useEffect(() => {
        // This will only run on the client, after initial hydration
        const hours = Math.floor(Math.random() * 5) + 1;
        const minutes = Math.floor(Math.random() * 60);
        setAvgResponseTime(`${hours}h ${minutes}m`);
    }, []);


    const openTickets = tickets.filter(t => t.status === 'open' || t.status === 'triaged' || t.status === 'waiting_human').length;
    const resolvedTickets = tickets.filter(t => t.status === 'resolved' || t.status === 'closed').length;
    const agentsOnline = users.filter(u => u.role === 'agent').length;

  return (
    <>
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Dashboard</h2>
      </div>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Open Tickets
            </CardTitle>
            <Package className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{openTickets}</div>}
            <p className="text-xs text-muted-foreground">
              Tickets needing attention
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Resolved Tickets
            </CardTitle>
            <CheckCheck className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
             {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{resolvedTickets}</div>}
            <p className="text-xs text-muted-foreground">
              Tickets resolved this month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Avg. Response Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{avgResponseTime}</div>}
            <p className="text-xs text-muted-foreground">
              Average time to first response (mocked)
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Agents Online</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            {isLoading ? <Skeleton className="h-8 w-1/2" /> : <div className="text-2xl font-bold">{agentsOnline}</div>}
            <p className="text-xs text-muted-foreground">
              Currently active support agents
            </p>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
