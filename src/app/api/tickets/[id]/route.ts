
import { NextRequest, NextResponse } from 'next/server';
import { tickets, agentSuggestions, conversation } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

// Get a single ticket
export async function GET(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await verifyAuth(req);
  if (!user) {
    return NextResponse.json({ message: 'Unauthorized' }, { status: 401 });
  }

  const ticket = tickets.find(t => t._id === params.id);

  if (!ticket) {
    return NextResponse.json({ message: 'Ticket not found' }, { status: 404 });
  }

  // In a real app, you'd check if the user has permission to view this ticket
  
  // Find the associated suggestion
  const suggestion = agentSuggestions.find(s => s.ticketId === ticket._id);
  
  // Find conversation
  const ticketConversation = [
    { type: 'user', author: ticket.customer.name, timestamp: ticket.createdAt, content: ticket.description, attachmentUrl: ticket.attachmentUrl },
    ...conversation.filter(c => c.ticketId === ticket._id)
  ];
  
  // If the ticket was auto-closed, add the AI reply to the conversation history for the user to see.
  if (suggestion?.autoClosed) {
    ticketConversation.push({
      type: 'agent',
      author: 'AI Assistant',
      timestamp: suggestion.createdAt,
      content: suggestion.draftReply
    });
  }


  return NextResponse.json({
    ticket,
    suggestion: suggestion || null,
    conversation: ticketConversation,
  });
}
