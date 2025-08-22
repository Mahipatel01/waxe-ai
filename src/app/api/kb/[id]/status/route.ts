
import { NextRequest, NextResponse } from 'next/server';
import { articles } from '@/lib/db';
import { z } from 'zod';
import { verifyAuth } from '@/lib/auth';

const statusSchema = z.object({
  status: z.enum(['draft', 'published']),
});

// Update an article's status
export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await verifyAuth(req);
  if (user?.role !== 'admin') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const validation = statusSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ message: 'Invalid data', errors: validation.error.errors }, { status: 400 });
    }

    const articleIndex = articles.findIndex(a => a._id === params.id);
    if (articleIndex === -1) {
      return NextResponse.json({ message: 'Article not found' }, { status: 404 });
    }

    articles[articleIndex].status = validation.data.status;
    articles[articleIndex].updatedAt = new Date().toISOString();

    return NextResponse.json(articles[articleIndex]);
  } catch (error) {
    return NextResponse.json({ message: 'An internal server error occurred' }, { status: 500 });
  }
}
