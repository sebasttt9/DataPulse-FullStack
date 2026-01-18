import { CurrentUser } from '../types/user';
import { useAuth } from '../context/AuthContext';

interface UseCurrentUserResult {
    loading: boolean;
    error: string | null;
    user: CurrentUser | null;
}

export default function useCurrentUser(): UseCurrentUserResult {
    const { user, initializing, loading, error } = useAuth();
    return {
        user: user as CurrentUser | null,
        loading: initializing || loading,
        error,
    };
}
