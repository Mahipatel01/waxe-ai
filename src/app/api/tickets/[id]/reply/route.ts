
import { NextRequest, NextResponse } from 'next/server';
import { tickets, addAuditLog, conversation, addConversationEntry } from '@/lib/db';
import { z } from 'zod';
import { verifyAuth } from '@/lib/auth';

const replySchema = z.object({
  content: z.string().min(1, { message: 'Reply content cannot be empty.' }),
});

// Add a reply to a ticket
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await verifyAuth(req);
  if (!user) { 
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  const ticketIndex = tickets.findIndex(t => t._id === params.id);
  if (ticketIndex === -1) {
    return NextResponse.json({ message: 'Ticket not found' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const validation = replySchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ message: 'Invalid data', errors: validation.error.errors }, { status: 400 });
    }
    
    const ticket = tickets[ticketIndex];
    const actorRole = user.role === 'user' ? 'user' : 'agent';
    
    addConversationEntry({
        ticketId: ticket._id,
        type: actorRole,
        author: user.name,
        content: validation.data.content,
    });
    
    if (actorRole === 'agent') {
        ticket.status = 'waiting_human'; // Or your preferred logic
    }
    
    ticket.updatedAt = new Date().toISOString();

    addAuditLog({
        ticketId: ticket._id,
        actor: actorRole,
        action: 'REPLY_SENT',
        meta: { userId: user._id, content: validation.data.content.substring(0, 50) },
        traceId: `trace-reply-${Math.random().toString(36).substring(7)}`,
    });

    return NextResponse.json(ticket);
  } catch (error) {
    return NextResponse.json({ message: 'An internal server error occurred' }, { status: 500 });
  }
}
