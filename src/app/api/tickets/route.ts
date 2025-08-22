
import { NextRequest, NextResponse } from 'next/server';
import { tickets, addTicket, addAuditLog, addAgentSuggestion, config } from '@/lib/db';
import { z } from 'zod';
import { verifyAuth } from '@/lib/auth';
import { getAgentAISuggestedResponse } from '@/ai/flows/ticket-responder';
import type { Ticket } from '@/lib/mock-data';

const ticketSchema = z.object({
  title: z.string().min(5),
  description: z.string().min(10),
  attachmentUrl: z.string().url().optional().or(z.literal('')),
});


// Create a new ticket
export async function POST(req: NextRequest) {
  const user = await verifyAuth(req);
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  try {
    const body = await req.json();
    const validation = ticketSchema.safeParse(body);

    if (!validation.success) {
      return NextResponse.json({ message: 'Invalid data', errors: validation.error.errors }, { status: 400 });
    }
    
    const traceId = `trace-${Math.random().toString(36).substring(7)}`;

    const newTicketData: Omit<Ticket, '_id' | 'createdAt' | 'updatedAt' | 'customer' | 'createdBy'> = {
      title: validation.data.title,
      description: validation.data.description,
      attachmentUrl: validation.data.attachmentUrl || undefined,
      status: 'open',
      category: 'other', // Default category
    };

    const newTicket = addTicket(newTicketData, user);

    addAuditLog({
        ticketId: newTicket._id,
        actor: 'user',
        action: 'TICKET_CREATED',
        meta: { userId: user.email },
        traceId,
    });

    // AI Triage (asynchronous, but we await for the result to update the ticket)
    try {
        const aiTriageResult = await getAgentAISuggestedResponse({
            ticketTitle: validation.data.title,
            ticketDescription: validation.data.description,
            conversationHistory: '',
        }, traceId);

        // Update ticket with AI results
        const ticketIndex = tickets.findIndex(t => t._id === newTicket._id);
        if (ticketIndex !== -1) {
            tickets[ticketIndex].category = aiTriageResult.category;
            
            // Persist the suggestion
            const newSuggestion = addAgentSuggestion({
              ticketId: newTicket._id,
              traceId: traceId,
              predictedCategory: aiTriageResult.category,
              confidence: aiTriageResult.confidence,
              articleIds: aiTriageResult.citations || [],
              draftReply: aiTriageResult.draftResponse,
              autoClosed: aiTriageResult.autoClose,
            });
            tickets[ticketIndex].agentSuggestionId = newSuggestion._id;

            addAuditLog({
                ticketId: newTicket._id,
                actor: 'system',
                action: 'AGENT_CLASSIFIED',
                meta: { category: aiTriageResult.category, confidence: aiTriageResult.confidence },
                traceId,
            });

             addAuditLog({
                ticketId: newTicket._id,
                actor: 'system',
                action: 'KB_RETRIEVED',
                meta: { articleIds: aiTriageResult.citations || [] },
                traceId,
            });

            addAuditLog({
                ticketId: newTicket._id,
                actor: 'system',
                action: 'DRAFT_GENERATED',
                meta: { draft: aiTriageResult.draftResponse, confidence: aiTriageResult.confidence },
                traceId,
            });

            if (aiTriageResult.autoClose) {
                tickets[ticketIndex].status = 'closed';
                 addAuditLog({
                    ticketId: newTicket._id,
                    actor: 'system',
                    action: 'TICKET_CLOSED_BY_AI',
                    meta: { confidence: aiTriageResult.confidence },
                    traceId,
                });
            } else {
                tickets[ticketIndex].status = 'open';
                 addAuditLog({
                    ticketId: newTicket._id,
                    actor: 'system',
                    action: 'TICKET_AWAITING_HUMAN',
                    meta: { confidence: aiTriageResult.confidence },
                    traceId,
                });
            }
        }
         return NextResponse.json(tickets[ticketIndex], { status: 201 });

    } catch (aiError) {
        console.error("AI Triage failed:", aiError);
        addAuditLog({
            ticketId: newTicket._id,
            actor: 'system',
            action: 'AI_TRIAGE_FAILED',
            meta: { error: (aiError as Error).message },
            traceId,
        });
        // Return the ticket even if AI fails
        return NextResponse.json(newTicket, { status: 201 });
    }

  } catch (error) {
    console.error(error);
    return NextResponse.json({ message: 'An internal server error occurred' }, { status: 500 });
  }
}

// Get all tickets
export async function GET(req: NextRequest) {
    const user = await verifyAuth(req);
    if (!user) {
      return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
    }
    // In a real app, you'd filter by user access here
    return NextResponse.json(tickets);
}
