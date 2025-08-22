'use client';

import * as React from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm } from 'react-hook-form';
import * as z from 'zod';
import { ArrowRight, Github } from 'lucide-react';
import { signIn, getSession } from 'next-auth/react';

import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { useToast } from '@/hooks/use-toast';
import { Separator } from '@/components/ui/separator';

const formSchema = z.object({
  email: z.string().email({ message: 'Please enter a valid email address.' }),
  password: z
    .string()
    .min(1, { message: 'Please enter your password.' }),
});

export function LoginFormWithGitHub() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [isGitHubLoading, setIsGitHubLoading] = React.useState(false);
  const { toast } = useToast();
  const router = useRouter();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      email: 'admin@example.com',
      password: 'password123',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsLoading(true);
    
    try {
      const result = await signIn('credentials', {
        email: values.email,
        password: values.password,
        redirect: false,
      });

      if (result?.error) {
        throw new Error('Invalid credentials');
      }

      toast({
        title: 'Login Successful!',
        description: "You're now logged in.",
      });
      
      router.push('/dashboard');
      router.refresh();

    } catch (error: any) {
      const errorMessage = error.message || 'That email or password doesn't look right.';
      toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: errorMessage,
      });
    } finally {
      setIsLoading(false);
    }
  }

  async function handleGitHubLogin() {
    setIsGitHubLoading(true);
    
    try {
      const result = await signIn('github', {
        callbackUrl: '/dashboard',
        redirect: false,
      });

      if (result?.error) {
        throw new Error('GitHub login failed');
      }

      if (result?.url) {
        window.location.href = result.url;
      }

    } catch (error: any) {
      toast({
        variant: 'destructive',
        title: 'GitHub Login Failed',
        description: error.message || 'Something went wrong with GitHub login.',
      });
    } finally {
      setIsGitHubLoading(false);
    }
  }

  return (
    <Card className="shadow-lg bg-secondary/50 border border-primary/20 backdrop-blur-sm">
      <CardHeader>
        <CardTitle className="text-2xl font-bold tracking-tight font-headline">
          Access Terminal
        </CardTitle>
        <CardDescription>
          Log in to access the dashboard. You can use GitHub OAuth or traditional credentials.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* GitHub OAuth Button */}
        <Button
          type="button"
          variant="outline"
          className="w-full"
          onClick={handleGitHubLogin}
          disabled={isGitHubLoading}
        >
          <Github className="mr-2 h-4 w-4" />
          {isGitHubLoading ? 'Connecting...' : 'Continue with GitHub'}
        </Button>

        <div className="relative">
          <div className="absolute inset-0 flex items-center">
            <Separator className="w-full" />
          </div>
          <div className="relative flex justify-center text-xs uppercase">
            <span className="bg-secondary px-2 text-muted-foreground">
              Or continue with
            </span>
          </div>
        </div>

        {/* Traditional Login Form */}
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Email</FormLabel>
                  <FormControl>
                    <Input
                      type="email"
                      placeholder="you@example.com"
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Password</FormLabel>
                  <FormControl>
                    <Input
                      type="password"
                      placeholder="••••••••"
                      {...field}
                      disabled={isLoading}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? 'Authenticating...' : 'Login'}
              {!isLoading && <ArrowRight className="ml-2 h-4 w-4" />}
            </Button>
          </form>
        </Form>
      </CardContent>
      <CardFooter className="text-sm">
        <p className="text-muted-foreground">
          Don't have an account?{' '}
          <Link
            href="/register"
            className="font-medium text-primary hover:text-accent-foreground underline-offset-4 hover:underline"
          >
            Register
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}

