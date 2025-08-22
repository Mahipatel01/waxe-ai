
import { NextRequest, NextResponse } from 'next/server';
import { users } from '@/lib/db';
import { verifyAuth } from '@/lib/auth';

// Get all users (for admin)
export async function GET(req: NextRequest) {
    const user = await verifyAuth(req);
    // Only admins should be able to list all users
    if (user?.role !== 'admin') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }
    // Don't return password hashes
    const safeUsers = users.map(({ password_hash, ...rest }) => rest);
    return NextResponse.json(safeUsers);
}
