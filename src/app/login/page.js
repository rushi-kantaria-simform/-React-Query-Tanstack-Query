'use client';

import { useContext, useState } from 'react';
import { Card, Form, Input, Button, Typography, message } from 'antd';
import Link from 'next/link';
import { AuthContext, useNavigation } from '@/context';
import { APP_ROUTES, getRoleHomeRoute } from '@/constants/routes';
import { getErrorMessage } from '@/lib/errors';
import styles from './Login.module.scss';

const { Title, Text } = Typography;

/**
 * Login page — authenticates a user and redirects to the dashboard.
 */
export default function LoginPage() {
  // `login` is a React Query mutation inside AuthContext; it clears the
  // previous session's cache, stores the token and loads `me` in one go.
  const { login, isLoggingIn } = useContext(AuthContext);
  const [redirecting, setRedirecting] = useState(false);
  const { navigate } = useNavigation();

  const handleSubmit = async (values) => {
    try {
      const user = await login(values);
      // Keep the button busy after success: the dashboard is still loading,
      // and an idle button would look like nothing happened.
      setRedirecting(true);
      navigate(getRoleHomeRoute(user.role));
    } catch (error) {
      message.error(getErrorMessage(error, 'Login failed. Please try again.'));
    }
  };

  return (
    <div className={styles.container}>
      <Card className={styles.card}>
        <Title level={3} className={styles.title}>
          Sign In
        </Title>
        <Form layout="vertical" onFinish={handleSubmit} requiredMark={false}>
          <Form.Item
            label="Email"
            name="email"
            rules={[
              { required: true, message: 'Email is required' },
              { type: 'email', message: 'Enter a valid email address' },
            ]}
          >
            <Input placeholder="you@example.com" autoComplete="email" />
          </Form.Item>
          <Form.Item
            label="Password"
            name="password"
            rules={[{ required: true, message: 'Password is required' }]}
          >
            <Input.Password placeholder="Password" autoComplete="current-password" />
          </Form.Item>
          <Form.Item>
            <Button type="primary" htmlType="submit" block loading={isLoggingIn || redirecting}>
              Sign In
            </Button>
          </Form.Item>
        </Form>
        <div className={styles.footer}>
          <Text type="secondary">Don&apos;t have an account? </Text>
          <Link href={APP_ROUTES.SIGNUP}>Sign up</Link>
        </div>
      </Card>
    </div>
  );
}
