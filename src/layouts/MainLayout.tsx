import { Outlet, Link, useLocation } from 'react-router-dom';
import { Zap, Globe } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

export function MainLayout() {
  const { t, i18n } = useTranslation();
  const location = useLocation();

  const toggleLanguage = () => {
    const newLang = i18n.language === 'en' ? 'zh' : 'en';
    i18n.changeLanguage(newLang);
  };

  const getLinkClass = (path: string) => {
    const isActive =
      location.pathname === path || (path !== '/' && location.pathname.startsWith(path));
    return cn(
      'transition-colors hover:text-foreground/80',
      isActive ? 'text-foreground' : 'text-foreground/60'
    );
  };

  return (
    <div className="min-h-screen bg-background text-foreground font-sans antialiased">
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 max-w-screen-2xl items-center mx-auto px-4 md:px-8">
          <div className="mr-4 flex">
            <Link className="mr-6 flex items-center space-x-2" to="/">
              <Zap className="h-6 w-6" />
              <span className="hidden font-bold sm:inline-block">{t('app.title')}</span>
            </Link>
            <nav className="flex items-center space-x-6 text-sm font-medium">
              <Link className={getLinkClass('/docs')} to="/docs">
                {t('nav.docs')}
              </Link>
              <Link className={getLinkClass('/components')} to="/components">
                {t('nav.components')}
              </Link>
              <Link className={getLinkClass('/api-test')} to="/api-test">
                API 测试
              </Link>
            </nav>
          </div>
          <div className="flex flex-1 items-center justify-end space-x-2">
            <Button variant="ghost" size="icon" onClick={toggleLanguage} title="Switch Language">
              <Globe className="h-5 w-5" />
              <span className="sr-only">Toggle Language</span>
            </Button>
          </div>
        </div>
      </header>
      <main className="flex-1">
        <div className="container relative max-w-screen-2xl py-6 md:py-10 px-4 md:px-8 mx-auto">
          <Outlet />
        </div>
      </main>
      <footer className="py-6 md:px-8 md:py-0">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-24 md:flex-row mx-auto px-4">
          <p className="text-balance text-center text-sm leading-loose text-muted-foreground md:text-left">
            {t('app.built_with')}
          </p>
        </div>
      </footer>
    </div>
  );
}
