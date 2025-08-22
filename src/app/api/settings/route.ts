
import { NextRequest, NextResponse } from 'next/server';
import { config } from '@/lib/db';
import { z } from 'zod';
import { verifyAuth } from '@/lib/auth';

const settingsSchema = z.object({
  autoCloseEnabled: z.boolean(),
  confidenceThreshold: z.number().min(0).max(1),
  slaHours: z.number().int().min(1),
});

// Get settings
export async function GET(req: NextRequest) {
  const user = await verifyAuth(req);
  if (user?.role !== 'admin') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  return NextResponse.json(config);
}


// Update settings
export async function POST(req: NextRequest) {
  const user = await verifyAuth(req);
  if (user?.role !== 'admin') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const validation = settingsSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ message: 'Invalid data', errors: validation.error.errors }, { status: 400 });
    }

    // In-memory update
    config.autoCloseEnabled = validation.data.autoCloseEnabled;
    config.confidenceThreshold = validation.data.confidenceThreshold;
    config.slaHours = validation.data.slaHours;

    return NextResponse.json(config);
  } catch (error) {
    return NextResponse.json({ message: 'An internal server error occurred' }, { status: 500 });
  }
}
