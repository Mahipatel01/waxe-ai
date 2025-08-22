import { NextRequest, NextResponse } from 'next/server';
import { articles } from '@/lib/db';
import { z } from 'zod';
import { verifyAuth } from '@/lib/auth';

const articleSchema = z.object({
  title: z.string().min(5),
  body: z.string().min(20),
  tags: z.string().optional(),
});

// Update an article
export async function PUT(req: NextRequest, { params }: { params: { id: string } }) {
  const user = await verifyAuth(req);
  if (user?.role !== 'admin') {
    return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
  }

  try {
    const body = await req.json();
    const validation = articleSchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json({ message: 'Invalid data', errors: validation.error.errors }, { status: 400 });
    }

    const articleIndex = articles.findIndex(a => a._id === params.id);
    if (articleIndex === -1) {
      return NextResponse.json({ message: 'Article not found' }, { status: 404 });
    }

    const updatedArticle = {
        ...articles[articleIndex],
        ...validation.data,
        tags: validation.data.tags ? validation.data.tags.split(',').map(t => t.trim()) : [],
        updatedAt: new Date().toISOString(),
    };

    articles[articleIndex] = updatedArticle;

    return NextResponse.json(updatedArticle);
  } catch (error) {
    return NextResponse.json({ message: 'An internal server error occurred' }, { status: 500 });
  }
}

// Delete an article
export async function DELETE(req: NextRequest, { params }: { params: { id: string } }) {
    const user = await verifyAuth(req);
    if (user?.role !== 'admin') {
      return NextResponse.json({ message: 'Forbidden' }, { status: 403 });
    }

  const articleIndex = articles.findIndex(a => a._id === params.id);
  if (articleIndex === -1) {
    return NextResponse.json({ message: 'Article not found' }, { status: 404 });
  }

  articles.splice(articleIndex, 1);

  return NextResponse.json({ message: 'Article deleted' }, { status: 200 });
}
