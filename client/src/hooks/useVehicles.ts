import { useState, useEffect, useCallback } from 'react';
import { Vehicle, CreateVehicleRequest, UpdateVehicleRequest, VehicleStats } from '../types/vehicle';
import { vehicleApi } from '../services/vehicleApi';

interface UseVehiclesReturn {
  vehicles: Vehicle[];
  stats: VehicleStats | null;
  loading: boolean;
  error: string | null;
  createVehicle: (vehicleData: CreateVehicleRequest) => Promise<void>;
  updateVehicle: (id: string, vehicleData: UpdateVehicleRequest) => Promise<void>;
  deleteVehicle: (id: string) => Promise<void>;
  refreshVehicles: () => Promise<void>;
  clearError: () => void;
}

export const useVehicles = (): UseVehiclesReturn => {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [stats, setStats] = useState<VehicleStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const clearError = useCallback(() => {
    setError(null);
  }, []);

  const fetchVehicles = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const [vehiclesData, statsData] = await Promise.all([
        vehicleApi.getAllVehicles(),
        vehicleApi.getVehicleStats()
      ]);
      setVehicles(vehiclesData);
      setStats(statsData);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch vehicles');
    } finally {
      setLoading(false);
    }
  }, []);

  const createVehicle = useCallback(async (vehicleData: CreateVehicleRequest) => {
    try {
      setError(null);
      await vehicleApi.createVehicle(vehicleData);
      await fetchVehicles(); // Refresh the list
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to create vehicle';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [fetchVehicles]);

  const updateVehicle = useCallback(async (id: string, vehicleData: UpdateVehicleRequest) => {
    try {
      setError(null);
      await vehicleApi.updateVehicle(id, vehicleData);
      await fetchVehicles(); // Refresh the list
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to update vehicle';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [fetchVehicles]);

  const deleteVehicle = useCallback(async (id: string) => {
    try {
      setError(null);
      await vehicleApi.deleteVehicle(id);
      await fetchVehicles(); // Refresh the list
    } catch (err) {
      const errorMessage = err instanceof Error ? err.message : 'Failed to delete vehicle';
      setError(errorMessage);
      throw new Error(errorMessage);
    }
  }, [fetchVehicles]);

  useEffect(() => {
    fetchVehicles();
  }, [fetchVehicles]);

  return {
    vehicles,
    stats,
    loading,
    error,
    createVehicle,
    updateVehicle,
    deleteVehicle,
    refreshVehicles: fetchVehicles,
    clearError,
  };
};

