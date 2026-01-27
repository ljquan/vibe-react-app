import { Card, CardHeader, CardTitle, CardContent } from '@/components/ui/card';

export default function Docs() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Documentation</h1>
        <p className="text-muted-foreground">
          Guides and reference documentation for Vibe React App.
        </p>
      </div>
      <div className="grid gap-6">
        <Card>
          <CardHeader>
            <CardTitle>Getting Started</CardTitle>
          </CardHeader>
          <CardContent>
            <p>
              Welcome to the Vibe React App documentation. This template is designed to help you build modern React applications with speed and confidence.
            </p>
            <p className="mt-4">
              To get started, edit <code>src/pages/Home.tsx</code> and save to reload.
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Project Structure</CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="list-disc pl-6 space-y-2">
              <li><code>src/components</code> - Reusable UI components</li>
              <li><code>src/layouts</code> - Page layouts</li>
              <li><code>src/pages</code> - Route components</li>
              <li><code>src/hooks</code> - Custom React hooks</li>
              <li><code>src/store</code> - Global state management</li>
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
