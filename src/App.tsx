import { createHashRouter, RouterProvider } from 'react-router-dom';
import { MainLayout } from '@/layouts/MainLayout';
import { Toaster } from '@/components/ui/toaster';
import Home from '@/pages/Home';
import Docs from '@/pages/Docs';
import Components from '@/pages/Components';
import ApiTest from '@/pages/ApiTest';

const router = createHashRouter([
  {
    path: '/',
    element: <MainLayout />,
    children: [
      {
        index: true,
        element: <Home />,
      },
      {
        path: 'docs',
        element: <Docs />,
      },
      {
        path: 'components',
        element: <Components />,
      },
      {
        path: 'api-test',
        element: <ApiTest />,
      },
    ],
  },
]);

const App: React.FC = () => {
  return (
    <>
      <RouterProvider router={router} />
      <Toaster />
    </>
  );
};

export default App;
