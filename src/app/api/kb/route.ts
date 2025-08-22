import { NextRequest, NextResponse } from 'next/server';
import { articles } from '@/lib/db';
import { z } from 'zod';
import { verifyAuth } from '@/lib/auth';

const articleSchema = z.object({
  title: z.string().min(5),
  body: z.string().min(20),
  tags: z.string().optional(),
});

// Get all articles or search
export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const query = searchParams.get('query');

  if (query) {
    const lowerCaseQuery = query.toLowerCase();
    const filteredArticles = articles.filter(
      (article) =>
        article.title.toLowerCase().includes(lowerCaseQuery) ||
        article.body.toLowerCase().includes(lowerCaseQuery) ||
        article.tags.some(tag => tag.toLowerCase().includes(lowerCaseQuery))
    );
    return NextResponse.json(filteredArticles);
  }

  return NextResponse.json(articles);
}

// Create a new article
export async function POST(req: NextRequest) {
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

    const newArticle = {
      _id: `KB-00${articles.length + 1}`,
      ...validation.data,
      tags: validation.data.tags ? validation.data.tags.split(',').map(t => t.trim()) : [],
      status: 'draft' as const,
      updatedAt: new Date().toISOString(),
    };

    articles.unshift(newArticle); // Add to the start
    return NextResponse.json(newArticle, { status: 201 });
  } catch (error) {
    return NextResponse.json({ message: 'An internal server error occurred' }, { status: 500 });
  }
}
