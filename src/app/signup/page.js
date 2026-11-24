'use client';

import { useState } from 'react';
import { Card, Form, Input, Select, Button, Typography, message } from 'antd';
import Link from 'next/link';
import { useNavigation } from '@/context';
import { useSignup } from '@/queries/misc.mutations';
import { getErrorMessage } from '@/lib/errors';
import { USER_ROLES } from '@/constants/roles';
import { APP_ROUTES } from '@/constants/routes';
import styles from './Signup.module.scss';

const { Title, Text } = Typography;

const ROLE_OPTIONS = [
  { label: 'Claimant', value: USER_ROLES.CLAIMANT },
  { label: 'Approver', value: USER_ROLES.APPROVER },
  { label: 'Finance', value: USER_ROLES.FINANCE },
];

const APPROVAL_LEVEL_OPTIONS = [
  { label: '1', value: 1 },
  { label: '2', value: 2 },
];

/**
 * Signup page — registers a new user, then redirects to login.
 */
export default function SignupPage() {
  const [role, setRole] = useState(undefined);
  const { navigate } = useNavigation();
  const signup = useSignup();

  const handleSubmit = (values) => {
    const payload = {
      name: values.name,
      email: values.email,
      password: values.password,
      role: values.role,
    };
    if (values.role === USER_ROLES.APPROVER) {
      payload.approvalLevel = values.approvalLevel;
    }

    signup.mutate(payload, {
      onSuccess: () => {
        message.success('Account created. Please sign in.');
        navigate(APP_ROUTES.LOGIN);
      },
      onError: (error) => message.error(getErrorMessage(error, 'Signup failed. Please try again.')),
    });
  };

  return (
    <div className={styles.container}>
      <Card className={styles.card}>
        <Title level={3} className={styles.title}>
          Create Account
        </Title>
        <Form layout="vertical" onFinish={handleSubmit} requiredMark={false}>
          <Form.Item
            label="Name"
            name="name"
            rules={[{ required: true, message: 'Name is required' }]}
          >
            <Input placeholder="Full name" autoComplete="name" />
          </Form.Item>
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
            rules={[
              { required: true, message: 'Password is required' },
              { min: 8, message: 'Password must be at least 8 characters' },
            ]}
          >
            <Input.Password placeholder="Password" autoComplete="new-password" />
          </Form.Item>
          <Form.Item
            label="Role"
            name="role"
            rules={[{ required: true, message: 'Role is required' }]}
          >
            <Select placeholder="Select a role" options={ROLE_OPTIONS} onChange={setRole} />
          </Form.Item>
          {role === USER_ROLES.APPROVER && (
            <Form.Item
              label="Approval Level"
              name="approvalLevel"
              rules={[{ required: true, message: 'Approval level is required' }]}
            >
              <Select placeholder="Select approval level" options={APPROVAL_LEVEL_OPTIONS} />
            </Form.Item>
          )}
          <Form.Item>
            <Button
              type="primary"
              htmlType="submit"
              block
              loading={signup.isPending || signup.isSuccess}
            >
              Sign Up
            </Button>
          </Form.Item>
        </Form>
        <div className={styles.footer}>
          <Text type="secondary">Already have an account? </Text>
          <Link href={APP_ROUTES.LOGIN}>Sign in</Link>
        </div>
      </Card>
    </div>
  );
}
