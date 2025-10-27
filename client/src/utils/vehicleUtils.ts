import { Vehicle, VehicleStatus, SortConfig, FilterConfig } from '../types/vehicle';

export const getStatusColor = (status: VehicleStatus): string => {
  switch (status) {
    case VehicleStatus.AVAILABLE:
      return 'bg-success-100 text-success-800 border-success-200';
    case VehicleStatus.IN_USE:
      return 'bg-primary-100 text-primary-800 border-primary-200';
    case VehicleStatus.MAINTENANCE:
      return 'bg-warning-100 text-warning-800 border-warning-200';
    default:
      return 'bg-gray-100 text-gray-800 border-gray-200';
  }
};

export const getStatusIcon = (status: VehicleStatus): string => {
  switch (status) {
    case VehicleStatus.AVAILABLE:
      return '✅';
    case VehicleStatus.IN_USE:
      return '🚗';
    case VehicleStatus.MAINTENANCE:
      return '🔧';
    default:
      return '❓';
  }
};

export const formatDate = (dateString: string): string => {
  const date = new Date(dateString);
  return new Intl.DateTimeFormat('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  }).format(date);
};

export const sortVehicles = (vehicles: Vehicle[], sortConfig: SortConfig): Vehicle[] => {
  return [...vehicles].sort((a, b) => {
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];

    if (aValue < bValue) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });
};

export const filterVehicles = (vehicles: Vehicle[], filterConfig: FilterConfig): Vehicle[] => {
  return vehicles.filter((vehicle) => {
    // Filter by status
    if (filterConfig.status && filterConfig.status !== 'all' && vehicle.status !== filterConfig.status) {
      return false;
    }

    // Filter by search term (license plate)
    if (filterConfig.search) {
      const searchTerm = filterConfig.search.toLowerCase();
      if (!vehicle.licensePlate.toLowerCase().includes(searchTerm)) {
        return false;
      }
    }

    return true;
  });
};

export const validateLicensePlate = (licensePlate: string): string | null => {
  if (!licensePlate.trim()) {
    return 'License plate is required';
  }
  
  if (licensePlate.length < 2) {
    return 'License plate must be at least 2 characters long';
  }
  
  if (licensePlate.length > 20) {
    return 'License plate must not exceed 20 characters';
  }
  
  if (!/^[A-Z0-9\-\s]+$/i.test(licensePlate)) {
    return 'License plate can only contain letters, numbers, hyphens, and spaces';
  }
  
  return null;
};

export const canDeleteVehicle = (vehicle: Vehicle): boolean => {
  return vehicle.status === VehicleStatus.AVAILABLE;
};

export const canChangeStatusTo = (currentStatus: VehicleStatus, newStatus: VehicleStatus): boolean => {
  // A vehicle in maintenance can only move to Available
  if (currentStatus === VehicleStatus.MAINTENANCE && newStatus !== VehicleStatus.AVAILABLE) {
    return false;
  }
  
  return true;
};

export const getStatusTransitionMessage = (currentStatus: VehicleStatus, newStatus: VehicleStatus): string | null => {
  if (!canChangeStatusTo(currentStatus, newStatus)) {
    return 'A vehicle in maintenance status can only move to Available status';
  }
  
  return null;
};

