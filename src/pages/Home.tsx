import { Button } from '@components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@components/ui/card';
import { useCounter } from '@hooks/useCounter';
import { ArrowRight, Code, Component, Layout, Zap } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router-dom';

export default function Home() {
  const { count, increment, decrement, reset } = useCounter();
  const { t } = useTranslation();

  return (
    <div className="flex flex-col gap-8">
      <section className="flex flex-col items-start gap-4 px-4 md:flex-row md:items-center md:gap-4 lg:px-0">
        <div className="flex flex-1 flex-col items-start gap-4">
          <h1 className="text-3xl font-bold leading-tight tracking-tighter md:text-4xl lg:leading-[1.1]">
            {t('home.title')}
          </h1>
          <p className="max-w-[750px] text-lg text-muted-foreground sm:text-xl">
            {t('home.subtitle')}
          </p>
          <div className="flex gap-4">
            <Button size="lg" asChild>
              <Link to="/docs">
                {t('home.get_started')} <ArrowRight className="ml-2 h-4 w-4" />
              </Link>
            </Button>
            <Button variant="outline" size="lg" asChild>
              <a
                href="https://github.com/ljquan/vibe-react-app"
                target="_blank"
                rel="noreferrer"
              >
                {t('home.view_on_github')}
              </a>
            </Button>
          </div>
        </div>
      </section>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <FeatureCard
          icon={<Zap className="h-10 w-10 text-primary" />}
          title={t('home.features.vite')}
          description={t('home.features.vite_desc')}
          href="https://vitejs.dev"
        />
        <FeatureCard
          icon={<Component className="h-10 w-10 text-primary" />}
          title={t('home.features.shadcn')}
          description={t('home.features.shadcn_desc')}
          href="https://ui.shadcn.com"
        />
        <FeatureCard
          icon={<Layout className="h-10 w-10 text-primary" />}
          title={t('home.features.tailwind')}
          description={t('home.features.tailwind_desc')}
          href="https://tailwindcss.com"
        />
        <FeatureCard
          icon={<Code className="h-10 w-10 text-primary" />}
          title={t('home.features.typescript')}
          description={t('home.features.typescript_desc')}
          href="https://www.typescriptlang.org"
        />
      </div>

      <section className="mt-8">
        <h2 className="mb-4 text-2xl font-bold tracking-tight">Interactive Demo</h2>
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>Counter Example</CardTitle>
            <CardDescription>
              A simple counter using custom hooks and state.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-center text-6xl font-bold tracking-tighter tabular-nums">
              {count}
            </div>
          </CardContent>
          <CardFooter className="justify-center gap-4">
            <Button variant="outline" onClick={decrement}>
              Decrement
            </Button>
            <Button onClick={increment}>Increment</Button>
            <Button variant="ghost" onClick={reset}>
              Reset
            </Button>
          </CardFooter>
        </Card>
      </section>
    </div>
  );
}

function FeatureCard({
  icon,
  title,
  description,
  href,
}: {
  icon: React.ReactNode;
  title: string;
  description: string;
  href?: string;
}) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noreferrer"
      className="block transition-all duration-200 hover:-translate-y-1 hover:shadow-md"
    >
      <Card className="h-full">
        <CardHeader>
          <div className="mb-2">{icon}</div>
          <CardTitle className="text-lg">{title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-muted-foreground">{description}</p>
        </CardContent>
      </Card>
    </a>
  );
}
