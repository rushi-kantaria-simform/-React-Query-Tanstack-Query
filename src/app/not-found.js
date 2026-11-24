'use client';

import { Result, Button } from 'antd';
import Link from 'next/link';
import { APP_ROUTES } from '@/constants/routes';
import styles from './not-found.module.scss';

/**
 * Rendered when a route does not match any page.
 */
export default function NotFound() {
  return (
    <div className={styles.container}>
      <Result
        status="404"
        title="404"
        subTitle="Sorry, the page you visited does not exist."
        extra={
          <Link href={APP_ROUTES.HOME}>
            <Button type="primary">Back Home</Button>
          </Link>
        }
      />
    </div>
  );
}
