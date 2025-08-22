
'use client';

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { PlusCircle, ArrowRight } from "lucide-react";
import Link from "next/link";
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Ticket } from '@/lib/mock-data';
import { useRouter } from "next/navigation";
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth } from "@/hooks/use-auth";
import { useToast } from "@/hooks/use-toast";
import { Skeleton } from "@/components/ui/skeleton";


const ticketSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  description: z.string().min(10, { message: 'Description must be at least 10 characters.' }),
  attachmentUrl: z.string().url({ message: "Please enter a valid URL." }).optional().or(z.literal('')),
});

function CreateTicketDialog({ onTicketCreated }: { onTicketCreated: () => void }) {
  const [open, setOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const { token } = useAuth();
  
  const form = useForm<z.infer<typeof ticketSchema>>({
    resolver: zodResolver(ticketSchema),
    defaultValues: {
      title: '',
      description: '',
      attachmentUrl: '',
    },
  });

  const handleSubmit = async (values: z.infer<typeof ticketSchema>) => {
    setIsLoading(true);
    try {
        const response = await fetch('/api/tickets', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(values),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to create ticket');
        }

        const newTicket = await response.json();

        toast({
            title: 'Ticket created successfully!',
            description: `AI has classified this ticket as: ${newTicket.category}`
        });

        onTicketCreated();
        setOpen(false);
        form.reset();
        router.push(`/dashboard/tickets/${newTicket._id}`);

    } catch (error: any) {
         toast({
            variant: 'destructive',
            title: 'An error occurred',
            description: error.message,
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button>
          <PlusCircle className="mr-2 h-4 w-4" />
          New Ticket
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-[500px]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)}>
            <DialogHeader>
              <DialogTitle>Create New Ticket</DialogTitle>
              <DialogDescription>
                Fill out the details below. An AI agent will perform an initial triage.
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-center gap-4">
                    <FormLabel className="text-right">Title</FormLabel>
                    <FormControl>
                      <Input {...field} className="col-span-3" disabled={isLoading} />
                    </FormControl>
                    <FormMessage className="col-span-4 pl-[calc(25%+1rem)]" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="description"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-start gap-4">
                    <FormLabel className="text-right pt-2">Description</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="col-span-3" rows={5} disabled={isLoading} />
                    </FormControl>
                    <FormMessage className="col-span-4 pl-[calc(25%+1rem)]" />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="attachmentUrl"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-center gap-4">
                    <FormLabel className="text-right">Attachment</FormLabel>
                    <FormControl>
                      <Input {...field} placeholder="https://example.com/image.png" className="col-span-3" disabled={isLoading} />
                    </FormControl>
                    <FormMessage className="col-span-4 pl-[calc(25%+1rem)]" />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Creating...' : 'Create Ticket'}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}


export default function TicketsPage() {
    const [tickets, setTickets] = React.useState<Ticket[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const { user, token } = useAuth();
    const { toast } = useToast();

    const fetchTickets = React.useCallback(async () => {
        if (!token) return;
        setIsLoading(true);
        try {
            const response = await fetch('/api/tickets', {
                headers: { 'Authorization': `Bearer ${token}` }
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to fetch tickets');
            }
            let data = await response.json();
            // If the user is an end-user, filter tickets to only show their own
            if (user?.role === 'user') {
                data = data.filter((ticket: Ticket) => ticket.createdBy === user._id);
            }
            setTickets(data);
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Failed to load tickets',
                description: error.message
            });
        } finally {
            setIsLoading(false);
        }
    }, [token, toast, user]);

    React.useEffect(() => {
        if (token) {
            fetchTickets();
        }
    }, [fetchTickets, token]);


  return (
    <>
      <div className="flex items-center justify-between space-y-2">
        <h2 className="text-3xl font-bold tracking-tight">Tickets</h2>
        <div className="flex items-center space-x-2">
          <CreateTicketDialog onTicketCreated={fetchTickets} />
        </div>
      </div>
      <Card className="md:hidden">
        <CardHeader>
            <CardTitle>Your Tickets</CardTitle>
            <CardDescription>
                A list of all support tickets you have access to.
            </CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-4">
            {isLoading ? (
                Array.from({ length: 4 }).map((_, i) => (
                    <Card key={i} className="p-4">
                        <Skeleton className="h-5 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-20 mb-3" />
                        <div className="flex gap-2">
                            <Skeleton className="h-6 w-24 rounded-full" />
                            <Skeleton className="h-6 w-24 rounded-full" />
                        </div>
                    </Card>
                ))
            ) : (
                tickets.map((ticket) => (
                    <Card key={ticket._id} className="group">
                         <CardContent className="p-4">
                             <Link href={`/dashboard/tickets/${ticket._id}`} className="font-medium text-primary hover:underline">{ticket.title}</Link>
                             <p className="text-sm text-muted-foreground">{ticket._id}</p>
                         </CardContent>
                         <CardFooter className="p-4 pt-0 flex justify-between items-center">
                            <div className="flex gap-2">
                                <Badge
                                    variant={ ticket.status === "open" ? "default" : ticket.status === "closed" || ticket.status === "resolved" ? "outline" : "secondary" }
                                    className="capitalize"
                                >{ticket.status.replace(/_/g, ' ')}</Badge>
                                <Badge variant="secondary" className="capitalize">{ticket.category}</Badge>
                            </div>
                            <Button asChild variant="ghost" size="icon">
                                <Link href={`/dashboard/tickets/${ticket._id}`}>
                                    <ArrowRight className="h-4 w-4" />
                                </Link>
                            </Button>
                         </CardFooter>
                    </Card>
                ))
            )}
        </CardContent>
      </Card>
      <Card className="hidden md:block">
        <CardHeader>
          <CardTitle>Your Tickets</CardTitle>
          <CardDescription>
            A list of all support tickets you have access to.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>ID</TableHead>
                <TableHead>Title</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Category</TableHead>
                <TableHead className="w-[50px]"></TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {isLoading ? (
                 Array.from({ length: 4 }).map((_, i) => (
                    <TableRow key={i}>
                        <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                        <TableCell><Skeleton className="h-5 w-3/4" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-6 w-24" /></TableCell>
                        <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                    </TableRow>
                ))
              ) : (
                tickets.map((ticket) => (
                    <TableRow key={ticket._id} className="group">
                    <TableCell className="font-medium">{ticket._id}</TableCell>
                    <TableCell>{ticket.title}</TableCell>
                    <TableCell>
                        <Badge
                          variant={
                            ticket.status === "open"
                              ? "default"
                              : ticket.status === "closed" || ticket.status === "resolved"
                              ? "outline"
                              : "secondary"
                          }
                          className="capitalize"
                        >
                          {ticket.status.replace(/_/g, ' ')}
                        </Badge>
                    </TableCell>
                    <TableCell>
                        <Badge variant="secondary" className="capitalize">
                          {ticket.category}
                        </Badge>
                    </TableCell>
                    <TableCell>
                        <Button asChild variant="ghost" size="icon" className="opacity-0 group-hover:opacity-100">
                        <Link href={`/dashboard/tickets/${ticket._id}`}>
                            <ArrowRight className="h-4 w-4" />
                        </Link>
                        </Button>
                    </TableCell>
                    </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </>
  );
}
