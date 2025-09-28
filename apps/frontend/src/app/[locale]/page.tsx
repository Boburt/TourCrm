import { getTranslations } from 'next-intl/server';

export default async function Home() {
  const t = await getTranslations('common');

  return (
    <main className="flex min-h-screen flex-col items-center justify-center p-24">
      <div className="z-10 w-full max-w-5xl items-center justify-between font-mono text-sm">
        <h1 className="text-4xl font-bold mb-4">Tour CRM</h1>
        <p className="text-lg">{t('welcome')}</p>
        <p className="text-sm mt-4">CRM система для туристической компании</p>
      </div>
    </main>
  );
}