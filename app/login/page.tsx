import LoginForm from './LoginForm';

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ as?: string }> }) {
  const { as } = await searchParams;
  const role = as === 'partner' ? 'partner' : 'owner';
  // Keyed so switching between the two never carries over what was typed.
  return <LoginForm key={role} as={role} />;
}
