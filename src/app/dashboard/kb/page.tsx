
'use client';

import React from 'react';
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
} from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Search, PlusCircle, MoreHorizontal, Trash2, Edit, AlertTriangle, FileUp, FileDown } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
} from "@/components/ui/dropdown-menu";
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '@/components/ui/form';
import { useAuth } from '@/hooks/use-auth';
import { Skeleton } from '@/components/ui/skeleton';
import { useToast } from '@/hooks/use-toast';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog"


type Article = {
    _id: string;
    title: string;
    body: string;
    tags: string[];
    status: 'draft' | 'published';
    updatedAt: string;
};

const articleSchema = z.object({
  title: z.string().min(5, { message: 'Title must be at least 5 characters.' }),
  body: z.string().min(20, { message: 'Body must be at least 20 characters.' }),
  tags: z.string().optional(),
});


function ArticleEditor({ article, onSave, children }: { article?: Article, onSave: () => void, children: React.ReactNode }) {
  const [open, setOpen] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);
  const { toast } = useToast();
  const { token } = useAuth();
  
  const form = useForm<z.infer<typeof articleSchema>>({
    resolver: zodResolver(articleSchema),
    defaultValues: {
      title: '',
      body: '',
      tags: '',
    },
  });

  React.useEffect(() => {
    if (article) {
        form.reset({
            title: article.title,
            body: article.body,
            tags: article.tags.join(', '),
        });
    } else {
        form.reset({ title: '', body: '', tags: ''});
    }
  }, [article, form, open]);


  const handleSubmit = async (values: z.infer<typeof articleSchema>) => {
    setIsLoading(true);
    const apiUrl = article?._id ? `/api/kb/${article._id}` : '/api/kb';
    const method = article?._id ? 'PUT' : 'POST';

    try {
        const response = await fetch(apiUrl, {
            method: method,
            headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
            body: JSON.stringify(values),
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.message || 'Failed to save article');
        }

        toast({
            title: `Article ${article?._id ? 'updated' : 'created'} successfully!`,
        });
        onSave(); // Refresh the list
        setOpen(false);

    } catch (error: any) {
        toast({
            variant: 'destructive',
            title: 'An error occurred',
            description: error.message,
        });
    } finally {
        setIsLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {children}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px]">
        <Form {...form}>
          <form onSubmit={form.handleSubmit(handleSubmit)}>
            <DialogHeader>
              <DialogTitle>{article?._id ? 'Edit Article' : 'Create New Article'}</DialogTitle>
              <DialogDescription>
                {article?._id ? 'Make changes to the article below.' : 'Fill out the details for your new knowledge base article.'}
              </DialogDescription>
            </DialogHeader>
            <div className="grid gap-4 py-4">
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-center gap-4">
                    <FormLabel className="text-right">Title</FormLabel>
                    <FormControl>
                      <Input {...field} className="col-span-3" disabled={isLoading} />
                    </FormControl>
                    <FormMessage className="col-span-4 pl-[calc(25%+1rem)]" />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="body"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-start gap-4">
                    <FormLabel className="text-right pt-2">Body</FormLabel>
                    <FormControl>
                      <Textarea {...field} className="col-span-3" rows={10} disabled={isLoading}/>
                    </FormControl>
                     <FormMessage className="col-span-4 pl-[calc(25%+1rem)]" />
                  </FormItem>
                )}
              />
               <FormField
                control={form.control}
                name="tags"
                render={({ field }) => (
                  <FormItem className="grid grid-cols-4 items-center gap-4">
                    <FormLabel className="text-right">Tags</FormLabel>
                    <FormControl>
                      <Input {...field} className="col-span-3" placeholder="e.g. password, billing, tech" disabled={isLoading} />
                    </FormControl>
                    <FormMessage className="col-span-4 pl-[calc(25%+1rem)]" />
                  </FormItem>
                )}
              />
            </div>
            <DialogFooter>
              <Button type="submit" disabled={isLoading}>
                {isLoading ? 'Saving...' : (article?._id ? 'Save Changes' : 'Create Article')}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}

function ActionsMenu({ article, onUpdate }: { article: Article, onUpdate: () => void }) {
    const { token } = useAuth();
    const { toast } = useToast();
    const [isStatusLoading, setIsStatusLoading] = React.useState(false);

    const handleStatusChange = async (status: 'published' | 'draft') => {
        setIsStatusLoading(true);
        try {
            const response = await fetch(`/api/kb/${article._id}/status`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
                body: JSON.stringify({ status }),
            });
            if (!response.ok) throw new Error('Failed to update status');
            toast({ title: `Article ${status === 'published' ? 'published' : 'reverted to draft'}.` });
            onUpdate();
        } catch (error: any) {
             toast({
                variant: 'destructive',
                title: 'An error occurred',
                description: error.message,
            });
        } finally {
            setIsStatusLoading(false);
        }
    };

    return (
         <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <Button variant="ghost" size="icon">
                    <MoreHorizontal className="h-4 w-4" />
                </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent>
                <ArticleEditor article={article} onSave={onUpdate}>
                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>
                        <Edit className="mr-2 h-4 w-4" />
                        <span>Edit</span>
                    </DropdownMenuItem>
                </ArticleEditor>
                <DropdownMenuSeparator />
                 {article.status === 'draft' ? (
                    <DropdownMenuItem 
                        onSelect={() => handleStatusChange('published')} 
                        disabled={isStatusLoading}
                    >
                       <FileUp className="mr-2 h-4 w-4" />
                        <span>Publish</span>
                    </DropdownMenuItem>
                ) : (
                    <DropdownMenuItem 
                        onSelect={() => handleStatusChange('draft')}
                        disabled={isStatusLoading}
                    >
                        <FileDown className="mr-2 h-4 w-4" />
                        <span>Unpublish</span>
                    </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DeleteAlert articleId={article._id} onDelete={onUpdate} />
            </DropdownMenuContent>
        </DropdownMenu>
    )
}

function DeleteAlert({ articleId, onDelete }: { articleId: string, onDelete: () => void }) {
    const [isLoading, setIsLoading] = React.useState(false);
    const { toast } = useToast();
    const { token } = useAuth();

    const handleDelete = async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/kb/${articleId}`, {
                method: 'DELETE',
                 headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.message || 'Failed to delete');
            }
            toast({ title: 'Article deleted successfully!' });
            onDelete();
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'An error occurred',
                description: error.message,
            });
        } finally {
            setIsLoading(false);
        }
    };

    return (
        <AlertDialog>
            <AlertDialogTrigger asChild>
                <DropdownMenuItem onSelect={(e) => e.preventDefault()} className="text-destructive focus:text-destructive focus:bg-destructive/10">
                    <Trash2 className="mr-2 h-4 w-4" />
                    <span>Delete</span>
                </DropdownMenuItem>
            </AlertDialogTrigger>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the article.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleDelete} disabled={isLoading} className="bg-destructive hover:bg-destructive/90">
                        {isLoading ? 'Deleting...' : 'Delete'}
                    </AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
    );
}


export default function KnowledgeBasePage() {
    const { user, token } = useAuth();
    const [articles, setArticles] = React.useState<Article[]>([]);
    const [isLoading, setIsLoading] = React.useState(true);
    const [searchTerm, setSearchTerm] = React.useState('');
    const { toast } = useToast();

    const fetchArticles = React.useCallback(async () => {
        setIsLoading(true);
        try {
            const response = await fetch(`/api/kb?query=${searchTerm}`, {
                headers: { 'Authorization': `Bearer ${token}` },
            });
            if (!response.ok) throw new Error('Failed to fetch articles');
            const data = await response.json();
            setArticles(data);
        } catch (error: any) {
            toast({
                variant: 'destructive',
                title: 'Failed to load articles',
                description: error.message,
            });
        } finally {
            setIsLoading(false);
        }
    }, [searchTerm, token, toast]);

    React.useEffect(() => {
        if(token) {
            fetchArticles();
        }
    }, [fetchArticles, token]);
    
    if (user?.role !== 'admin') {
      return (
          <div className="flex flex-col items-center justify-center h-full text-center">
              <Card className="w-full max-w-md">
                <CardHeader>
                    <CardTitle className="flex items-center justify-center gap-2"><AlertTriangle className="text-destructive"/> Access Denied</CardTitle>
                </CardHeader>
                <CardContent>
                    <p>You do not have permission to view this page. Please contact an administrator.</p>
                </CardContent>
              </Card>
          </div>
      );
    }

  return (
    <>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 md:space-y-0">
        <div className="flex-1">
          <h2 className="text-3xl font-bold tracking-tight">Knowledge Base</h2>
          <p className="text-muted-foreground">Manage your knowledge base articles.</p>
        </div>
        <div className="flex w-full md:w-auto items-center space-x-2">
            <ArticleEditor onSave={fetchArticles}>
                 <Button className="w-full md:w-auto">
                    <PlusCircle className="mr-2 h-4 w-4" />
                    New Article
                </Button>
            </ArticleEditor>
        </div>
      </div>
      <div className="mt-4">
        <form onSubmit={(e) => { e.preventDefault(); fetchArticles(); }} className="flex items-center gap-2">
            <Input
                placeholder="Search articles..."
                className="max-w-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
            <Button type="submit" variant="outline" size="icon">
              <Search className="h-4 w-4" />
            </Button>
        </form>
      </div>

       {/* Mobile View */}
        <div className="grid gap-4 md:hidden mt-4">
            {isLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                    <Card key={i} className="p-4">
                        <Skeleton className="h-5 w-3/4 mb-2" />
                        <Skeleton className="h-4 w-20 mb-3" />
                        <div className="flex justify-between items-center">
                            <Skeleton className="h-6 w-20 rounded-full" />
                            <Skeleton className="h-8 w-8 rounded-full" />
                        </div>
                    </Card>
                ))
            ) : (
                articles.map((article) => (
                    <Card key={article._id}>
                        <CardHeader>
                            <CardTitle>{article.title}</CardTitle>
                            <CardDescription>
                                Last updated: {new Date(article.updatedAt).toLocaleDateString()}
                            </CardDescription>
                        </CardHeader>
                        <CardContent>
                            <Badge variant={article.status === 'published' ? 'default' : 'outline'}>
                                {article.status}
                            </Badge>
                        </CardContent>
                        <CardFooter>
                             <ActionsMenu article={article} onUpdate={fetchArticles} />
                        </CardFooter>
                    </Card>
                ))
            )}
        </div>

      {/* Desktop View */}
      <Card className="hidden md:block mt-4">
        <CardContent className="mt-6">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead>Title</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Last Updated</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {isLoading ? (
                        Array.from({ length: 3 }).map((_, i) => (
                            <TableRow key={i}>
                                <TableCell><Skeleton className="h-5 w-3/4" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-20" /></TableCell>
                                <TableCell><Skeleton className="h-5 w-24" /></TableCell>
                                <TableCell><Skeleton className="h-8 w-8" /></TableCell>
                            </TableRow>
                        ))
                    ) : (
                        articles.map((article) => (
                            <TableRow key={article._id}>
                                <TableCell className="font-medium">{article.title}</TableCell>
                                <TableCell>
                                    <Badge variant={article.status === 'published' ? 'default' : 'outline'} className="capitalize">
                                        {article.status}
                                    </Badge>
                                </TableCell>
                                <TableCell>
                                    {new Date(article.updatedAt).toLocaleDateString()}
                                </TableCell>
                                <TableCell>
                                   <ActionsMenu article={article} onUpdate={fetchArticles} />
                                </TableCell>
                            </TableRow>
                        ))
                    )}
                </TableBody>
            </Table>
        </CardContent>
      </Card>
    </>
  );
}
