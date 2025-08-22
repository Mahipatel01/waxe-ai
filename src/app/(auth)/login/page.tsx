
import { LoginFormWithGitHub } from '@/components/login-form-with-github';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Login | SwiftBoard',
    description: 'Log in to your SwiftBoard account.',
};

export default function LoginPage() {
  return <LoginFormWithGitHub />;
}
