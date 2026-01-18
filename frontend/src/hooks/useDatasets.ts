import { useCallback, useEffect, useState } from 'react';
import apiClient from '../lib/api';
import { DatasetSummary, DatasetPreview } from '../types/dataset';
import { useAuth } from '../context/AuthContext';

interface UseDatasetsResult {
    loading: boolean;
    error: string | null;
    datasets: DatasetSummary[];
    selectedDataset: DatasetPreview | null;
    previewDataset: (id: string) => Promise<void>;
    refresh: () => Promise<void>;
}

export default function useDatasets(): UseDatasetsResult {
    const [datasets, setDatasets] = useState<DatasetSummary[]>([]);
    const [selectedDataset, setSelectedDataset] = useState<DatasetPreview | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const { token, initializing } = useAuth();

    const fetchDatasets = useCallback(async () => {
        setLoading(true);
        setError(null);
        try {
            const { data } = await apiClient.get('/datasets', {
                params: { limit: 6 },
            });
            const response = data?.data ?? data;
            setDatasets(
                (response?.data ?? []).map((item: any) => ({
                    id: item.id,
                    name: item.name,
                    description: item.description,
                    rows: item.analysis?.rows ?? item.preview?.length ?? 0,
                    columns: item.analysis?.columns ?? (item.preview?.[0] ? Object.keys(item.preview[0]).length : 0),
                    updatedAt: item.updatedAt,
                }))
            );
        } catch (err) {
            setError('No se pudieron cargar los datasets');
            setDatasets([]);
        } finally {
            setLoading(false);
        }
    }, []);

    const previewDataset = useCallback(async (id: string) => {
        setError(null);
        try {
            const { data } = await apiClient.get(`/datasets/${id}/preview`);
            setSelectedDataset(data);
        } catch (err) {
            setError('No se pudo obtener la vista previa');
        }
    }, []);

    useEffect(() => {
        if (initializing) {
            return;
        }

        if (!token) {
            setDatasets([]);
            setSelectedDataset(null);
            setLoading(false);
            return;
        }

        fetchDatasets();
    }, [token, initializing, fetchDatasets]);

    return {
        loading,
        error,
        datasets,
        selectedDataset,
        previewDataset,
        refresh: fetchDatasets,
    };
}
