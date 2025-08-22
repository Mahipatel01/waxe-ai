
import { NextRequest, NextResponse } from 'next/server';
import { tickets } from '@/lib/db';
import { z } from 'zod';
import { verifyAuth } from '@/lib/auth';
import type { Ticket } from '@/lib/mock-data';

const statusSchema = z.object({
  status: z.enum(['open', 'triaged', 'waiting_human', 'resolved', 'closed']),
});

// Update ticket status
export async function POST(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await verifyAuth(req);
  if (!user || user.role === 'user') { // Only agents or admins can change status
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  const ticketIndex = tickets.findIndex(t => t._id === params.id);
  if (ticketIndex === -1) {
    return NextResponse.json({ message: 'Ticket not found' }, { status: 404 });
  }

  try {
    const body = await req.json();
    const validation = statusSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ message: 'Invalid data', errors: validation.error.errors }, { status: 400 });
    }
    
    const ticket = tickets[ticketIndex];
    const oldStatus = ticket.status;
    ticket.status = validation.data.status;
    ticket.updatedAt = new Date().toISOString();

    // Here you would also create an AuditLog entry for the status change

    return NextResponse.json(ticket);
  } catch (error) {
    return NextResponse.json({ message: 'An internal server error occurred' }, { status: 500 });
  }
}
