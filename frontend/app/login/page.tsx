import { LoginPage } from '@/pages/login';

type Props = { searchParams: Promise<{ next?: string | string[] }> };

export default async function Page({ searchParams }: Props) {
  const { next } = await searchParams;
  return <LoginPage next={typeof next === 'string' ? next : null} />;
}
