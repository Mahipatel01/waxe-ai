import { RegisterForm } from '@/components/register-form';
import type { Metadata } from 'next';

export const metadata: Metadata = {
    title: 'Register | SwiftBoard',
    description: 'Create a new SwiftBoard account.',
};

export default function RegisterPage() {
  return <RegisterForm />;
}
