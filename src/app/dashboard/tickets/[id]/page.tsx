
'use client';

import React from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import {
  ArrowLeft,
  Bot,
  CheckCircle,
  FileText,
  Send,
  User,
  MessageSquare,
  Paperclip,
  Sparkles,
  BookOpen,
  Tag,
  Lightbulb,
  CheckCircle2,
  ExternalLink,
  ShieldQuestion,
  UserCheck,
} from "lucide-react";
import Link from "next/link";
import { getAgentAISuggestedResponse, GetAgentAISuggestedResponseOutput } from "@/ai/flows/ticket-responder";
import { auditLogs as allAuditLogs } from '@/lib/db';
import type { Ticket, ConversationEntry, AuditLog, AgentSuggestion } from '@/lib/mock-data';
import { useAuth } from '@/hooks/use-auth';
import { useToast } from '@/hooks/use-toast';
import { Skeleton } from '@/components/ui/skeleton';


function AgentActivity({
  suggestion,
  onUseSuggestion,
}: {
  suggestion: AgentSuggestion | null;
  onUseSuggestion: (suggestion: string) => void;
}) {
  const [isLoading, setIsLoading] = React.useState(!suggestion);
  
  // This effect is just for showing skeleton loaders if suggestion is not passed initially
  React.useEffect(() => {
    if (suggestion) {
      setIsLoading(false);
    }
  }, [suggestion]);


  const draftResponse = suggestion?.draftReply;

  return (
    <Card className="bg-secondary/50 border-primary/20">
       <CardHeader>
        <CardTitle className="flex items-center gap-2 text-lg">
          <Bot className="text-primary" />
          <span>AI Agent Activity</span>
        </CardTitle>
        <CardDescription>
            The agent's analysis and draft response.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Step 1: Classification */}
        <div className="flex items-start gap-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Tag className="h-5 w-5" />
            </div>
            <div>
                <p className="font-semibold">Ticket Classified</p>
                {isLoading ? <Skeleton className="h-5 w-24 mt-1" /> : (
                    <p className="text-sm text-muted-foreground">
                        Category set to <Badge variant="secondary" className="capitalize">{suggestion?.predictedCategory || 'N/A'}</Badge>
                    </p>
                )}
            </div>
        </div>

        {/* Step 2: KB Search (simulated) */}
         <div className="flex items-start gap-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <BookOpen className="h-5 w-5" />
            </div>
            <div>
                <p className="font-semibold">Knowledge Base</p>
                 {isLoading ? <Skeleton className="h-5 w-40 mt-1" /> : (
                    <p className="text-sm text-muted-foreground">
                        {suggestion?.articleIds && suggestion.articleIds.length > 0 ? `Referenced ${suggestion.articleIds.join(', ')}` : "No relevant articles found."}
                    </p>
                )}
            </div>
        </div>

         {/* Step 3: Draft Generation */}
        <div className="flex items-start gap-4">
            <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                <Lightbulb className="h-5 w-5" />
            </div>
            <div className="flex-1">
                <p className="font-semibold">Suggested Response</p>
                <div className="text-sm text-muted-foreground mt-1">
                     {isLoading ? (
                        <div className="space-y-2 pt-1">
                            <Skeleton className="h-4 w-5/6" />
                            <Skeleton className="h-4 w-full" />
                            <Skeleton className="h-4 w-3/4" />
                        </div>
                    ) : (
                        <div className="prose prose-sm max-w-none dark:prose-invert text-foreground/90 bg-background/50 p-3 rounded-md border">
                          {draftResponse || "Sorry, I couldn't generate a suggestion at this time."}
                        </div>
                    )}
                </div>
            </div>
        </div>

      </CardContent>
       <CardFooter>
            <Button variant="ghost" size="sm" onClick={() => draftResponse && onUseSuggestion(draftResponse)} disabled={isLoading || !draftResponse}>
              <Sparkles className="mr-2 h-4 w-4" />
              Use Suggestion
            </Button>
      </CardFooter>
    </Card>
  );
}

const actionIcons: { [key: string]: React.ElementType } = {
    TICKET_CREATED: Paperclip,
    REPLY_SENT: MessageSquare,
    DRAFT_GENERATED: Bot,
    AGENT_CLASSIFIED: Tag,
    KB_RETRIEVED: BookOpen,
    TICKET_CLOSED_BY_AI: CheckCircle2,
    TICKET_AWAITING_HUMAN: UserCheck,
    AI_TRIAGE_FAILED: ShieldQuestion,
    TICKET_CLOSED: CheckCircle2,
    TICKET_REPLIED: MessageSquare,
    STATUS_CHANGED: FileText,
    default: FileText,
};

const actorIcons: { [key: string]: React.ElementType } = {
    user: User,
    agent: User,
    system: Bot,
};

function AuditTrail({ ticketId }: { ticketId: string }) {
    const [relevantLogs, setRelevantLogs] = React.useState<AuditLog[]>([]);

    React.useEffect(() => {
        // In a real app, you would fetch these logs from an API
        const logs = allAuditLogs.filter(log => log.ticketId === ticketId).sort((a,b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
        setRelevantLogs(logs);
    }, [ticketId]);

    if (relevantLogs.length === 0) {
        return (
            <Card>
                <CardHeader>
                    <CardTitle>Audit Trail</CardTitle>
                </CardHeader>
                <CardContent>
                    <p className="text-sm text-muted-foreground">No actions have been logged for this ticket yet.</p>
                </CardContent>
            </Card>
        )
    }

    return (
        <Card>
            <CardHeader>
                <CardTitle>Audit Trail</CardTitle>
                <CardDescription>A log of all actions on this ticket.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-6">
                    {relevantLogs.map((log, index) => {
                        const Icon = actionIcons[log.action] || actionIcons.default;
                        const ActorIcon = actorIcons[log.actor] || User;
                        return (
                             <div key={index} className="flex items-start gap-4">
                                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-secondary text-secondary-foreground">
                                    <Icon className="h-4 w-4" />
                                </div>
                                <div className="flex-1">
                                    <p className="text-sm font-medium">{log.action.replace(/_/g, ' ')}</p>
                                    <p className="text-xs text-muted-foreground">
                                        by <span className="font-semibold capitalize">{log.actor}</span> at {new Date(log.timestamp).toLocaleTimeString()}
                                    </p>
                                </div>
                            </div>
                        )
                    })}
                </div>
            </CardContent>
        </Card>
    );
}

export default function TicketDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const [ticket, setTicket] = React.useState<Ticket | null>(null);
  const [suggestion, setSuggestion] = React.useState<AgentSuggestion | null>(null);
  const [conversation, setConversation] = React.useState<ConversationEntry[]>([]);
  const [reply, setReply] = React.useState('');
  const [isLoading, setIsLoading] = React.useState(true);
  const [isSubmitting, setIsSubmitting] = React.useState(false);
  const [action, setAction] = React.useState<'reply' | 'resolve' | null>(null);
  const [error, setError] = React.useState<string | null>(null);

  const { user, token } = useAuth();
  const { toast } = useToast();

  const fetchTicket = React.useCallback(async () => {
    if (!token) return;
    setIsLoading(true);
    setError(null);
    try {
        const res = await fetch(`/api/tickets/${params.id}`, {
            headers: { 'Authorization': `Bearer ${token}` }
        });
        if (!res.ok) {
            throw new Error(res.status === 404 ? 'Ticket not found' : 'Failed to fetch ticket');
        }
        const data = await res.json();
        setTicket(data.ticket);
        setSuggestion(data.suggestion);
        setConversation(data.conversation);
    } catch (e: any) {
        setError(e.message);
    } finally {
        setIsLoading(false);
    }
  }, [params.id, token]);
  
  React.useEffect(() => {
    if(token) {
        fetchTicket();
    }
  }, [fetchTicket, token]);

  const handleAction = async (actionType: 'reply' | 'resolve') => {
    if (!ticket || !token) return;
    setIsSubmitting(true);
    setAction(actionType);

    let url: string;
    let body: any;
    let successMessage: string;

    if (actionType === 'reply') {
        if (!reply.trim()) {
            setIsSubmitting(false);
            return;
        };
        url = `/api/tickets/${ticket._id}/reply`;
        body = { content: reply };
        successMessage = 'Reply sent successfully!';
    } else { // resolve
        url = `/api/tickets/${ticket._id}/status`;
        body = { status: 'resolved' };
        successMessage = 'Ticket has been marked as resolved.';
    }

    try {
        const response = await fetch(url, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(body),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to update ticket');
        }

        const updatedTicket = await response.json();
        setTicket(updatedTicket); 
        
        if (actionType === 'reply') {
            const newEntry: ConversationEntry = {
                type: 'agent',
                author: user?.name || 'Support Agent', 
                timestamp: new Date().toISOString(),
                content: reply,
            };
            setConversation([...conversation, newEntry]);
            setReply('');
        }
        
        toast({ title: 'Success!', description: successMessage });
        fetchTicket(); // Re-fetch to get latest conversation and status

    } catch (error: any) {
        toast({ variant: 'destructive', title: 'An error occurred', description: error.message });
    } finally {
        setIsSubmitting(false);
        setAction(null);
    }
  };

  const handleUseSuggestion = (suggestionText: string) => {
    setReply(suggestionText);
  };
  
  if (isLoading) {
    return (
        <div className="flex flex-col gap-8">
            <Skeleton className="h-8 w-40 mb-4" />
            <div className="flex items-start justify-between">
                <div>
                    <Skeleton className="h-10 w-80" />
                    <Skeleton className="h-5 w-60 mt-2" />
                </div>
                <div className="flex items-center gap-2">
                    <Skeleton className="h-6 w-20 rounded-full" />
                    <Skeleton className="h-6 w-20 rounded-full" />
                </div>
            </div>
             <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
                <div className="md:col-span-2 flex flex-col gap-6">
                    <Card>
                        <CardHeader><Skeleton className="h-8 w-48" /></CardHeader>
                        <CardContent className="space-y-4 pt-6">
                            <Skeleton className="h-20 w-full" />
                            <Skeleton className="h-16 w-full" />
                        </CardContent>
                    </Card>
                     <Card>
                        <CardHeader><Skeleton className="h-8 w-32" /></CardHeader>
                        <CardContent className="pt-6"><Skeleton className="h-24 w-full" /></CardContent>
                        <CardFooter><Skeleton className="h-10 w-48" /></CardFooter>
                    </Card>
                </div>
                <div className="md:col-span-1 flex flex-col gap-6">
                    <Card><CardContent className="p-6"><Skeleton className="h-32 w-full" /></CardContent></Card>
                    <Card><CardContent className="p-6"><Skeleton className="h-48 w-full" /></CardContent></Card>
                </div>
             </div>
        </div>
    )
  }

  if (error || !ticket) {
    return (
        <div className="flex flex-col items-center justify-center h-full text-center p-8">
            <Card className="w-full max-w-md">
            <CardHeader>
                <CardTitle className="flex items-center justify-center gap-2">Ticket Not Found</CardTitle>
            </CardHeader>
            <CardContent>
                <p>{error || 'The ticket you are looking for does not exist.'}</p>
                <Button asChild variant="outline" size="sm" className="mt-4">
                    <Link href="/dashboard/tickets">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Back to Tickets
                    </Link>
                </Button>
            </CardContent>
            </Card>
      </div>
    );
  }

  const isTicketClosed = ticket.status === 'closed' || ticket.status === 'resolved';

  return (
    <div className="flex flex-col gap-8">
      <div>
        <Button asChild variant="outline" size="sm" className="mb-4">
          <Link href="/dashboard/tickets">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Tickets
          </Link>
        </Button>
        <div className="flex items-start justify-between">
          <div>
            <h2 className="text-3xl font-bold tracking-tight">{ticket.title}</h2>
            <div className="text-sm text-muted-foreground mt-1">
              Opened by {ticket.customer.name} ({ticket.customer.email})
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Badge
              variant={
                ticket.status === "open"
                  ? "default"
                  : isTicketClosed
                  ? "outline"
                  : "secondary"
              }
              className="capitalize"
            >
              {ticket.status.replace(/_/g, ' ')}
            </Badge>
            <Badge
              variant="secondary"
              className="capitalize"
            >
              {ticket.category}
            </Badge>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8 items-start">
        <div className="md:col-span-2 flex flex-col gap-6">
          {/* Conversation Thread */}
          <Card>
            <CardHeader>
              <CardTitle>Conversation</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {conversation.map((entry, index) => (
                <div key={index} className="flex items-start gap-4">
                  <div className="flex-shrink-0">
                    {entry.type === "user" ? (
                      <User className="h-6 w-6 text-muted-foreground" />
                    ) : (
                      <Bot className="h-6 w-6 text-primary" />
                    )}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <p className="font-semibold">{entry.author}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(entry.timestamp).toLocaleString()}
                      </p>
                    </div>
                    <div className="text-sm text-muted-foreground mt-1 whitespace-pre-wrap">
                      <p>{entry.content}</p>
                      {entry.attachmentUrl && (
                        <div className="mt-2">
                            <a 
                                href={entry.attachmentUrl} 
                                target="_blank" 
                                rel="noopener noreferrer" 
                                className="inline-flex items-center gap-2 text-primary hover:underline"
                            >
                                <Paperclip className="h-4 w-4" />
                                <span>View Attachment</span>
                                <ExternalLink className="h-3 w-3" />
                            </a>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Reply Form */}
         {!isTicketClosed && (
          <Card>
            <CardHeader>
              <CardTitle>Your Reply</CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                placeholder="Type your response here..."
                rows={6}
                value={reply}
                onChange={(e) => setReply(e.target.value)}
                disabled={isTicketClosed || isSubmitting}
              />
            </CardContent>
             
              <CardFooter className="flex justify-between">
                <Button onClick={() => handleAction('reply')} disabled={!reply.trim() || isTicketClosed || isSubmitting}>
                    <Send className="mr-2 h-4 w-4" />
                    {isSubmitting && action === 'reply' ? 'Sending...' : 'Send Reply'}
                </Button>
                {user?.role !== 'user' && !isTicketClosed && (
                    <Button variant="outline" onClick={() => handleAction('resolve')} disabled={isSubmitting}>
                    <CheckCircle className="mr-2 h-4 w-4" />
                    {isSubmitting && action === 'resolve' ? 'Resolving...' : 'Mark as Resolved'}
                    </Button>
                )}
              </CardFooter>
            
          </Card>
         )}
        </div>

        {/* Right Panel */}
        <div className="md:col-span-1 flex flex-col gap-6">
          {!isTicketClosed && user?.role !== 'user' && (
            <AgentActivity
                suggestion={suggestion}
                onUseSuggestion={handleUseSuggestion}
            />
          )}
          <AuditTrail ticketId={ticket._id} />
        </div>
      </div>
    </div>
  );
}
