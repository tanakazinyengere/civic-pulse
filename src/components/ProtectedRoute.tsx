import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { toast } from 'sonner';

interface ProtectedRouteProps {
  children: React.ReactNode;
  requiredRole?: 'admin' | 'municipality';
}

const ProtectedRoute = ({ children, requiredRole }: ProtectedRouteProps) => {
  const { user, loading, isAdmin, isMunicipality } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    if (loading) return;
    if (!user) {
      toast.error('Please sign in to access this page');
      navigate('/auth?mode=login');
      return;
    }
    if (requiredRole === 'admin' && !isAdmin) {
      toast.error('Admin access required');
      navigate('/dashboard');
      return;
    }
    if (requiredRole === 'municipality' && !isMunicipality && !isAdmin) {
      toast.error('Municipality access required');
      navigate('/dashboard');
    }
  }, [user, loading, isAdmin, isMunicipality, requiredRole, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-background flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (!user) return null;
  if (requiredRole === 'admin' && !isAdmin) return null;
  if (requiredRole === 'municipality' && !isMunicipality && !isAdmin) return null;

  return <>{children}</>;
};

export default ProtectedRoute;
