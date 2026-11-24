import 'antd/dist/reset.css';
import './globals.scss';
import QueryProvider from '@/providers/QueryProvider';
import { AuthProvider, NavigationProvider } from '@/context';

export const metadata = {
  title: 'Expense Claims Management',
  description: 'Expense Claim Management System',
};

/**
 * Root layout applied to every route.
 *
 * Provider order matters: AuthProvider reads the current user from a React
 * Query query, so it must sit INSIDE QueryProvider.
 * @param {{ children: React.ReactNode }} props
 */
export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body>
        <QueryProvider>
          <AuthProvider>
            <NavigationProvider>{children}</NavigationProvider>
          </AuthProvider>
        </QueryProvider>
      </body>
    </html>
  );
}
