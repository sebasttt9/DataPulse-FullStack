import { useCallback, useEffect, useState } from 'react';
import apiClient from '../lib/api';
import { DashboardSummary } from '../types/dashboard';
import { useAuth } from '../context/AuthContext';

interface UseDashboardsResult {
    loading: boolean;
    error: string | null;
    dashboards: DashboardSummary[];
    refresh: () => Promise<void>;
}

export default function useDashboards(): UseDashboardsResult {
    const [dashboards, setDashboards] = useState<DashboardSummary[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { token, initializing } = useAuth();

    const fetchDashboards = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await apiClient.get('/dashboards', {
                params: { limit: 6 },
            });
            const response = data?.data ?? data;
            setDashboards(
                (response?.data ?? []).map((item: any) => ({
                    id: item.id,
                    title: item.title,
                    description: item.description,
                    datasetId: item.dataset?.id ?? item.datasetId,
                    datasetName: item.dataset?.name ?? item.datasetName ?? 'Dataset',
                    widgets: item.widgets?.length ?? item.widgets ?? 0,
                    updatedAt: item.updatedAt,
                }))
            );
        } catch (err) {
            setError('No se pudieron cargar los dashboards');
            setDashboards([]);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (initializing) {
            return;
        }

        if (!token) {
            setDashboards([]);
            setLoading(false);
            return;
        }

        fetchDashboards();
    }, [token, initializing, fetchDashboards]);

    return {
        loading,
        error,
        dashboards,
        refresh: fetchDashboards,
    };
}
