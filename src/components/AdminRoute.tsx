import RoleRoute from './RoleRoute';

export default function AdminRoute({ children }: { children: React.ReactNode }) {
  return <RoleRoute roles={['admin', 'super-admin']}>{children}</RoleRoute>;
}
