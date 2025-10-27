import React, { useState } from 'react';
import { Vehicle, VehicleStatus, SortConfig } from '../types/vehicle';
import { Badge } from './ui/Badge';
import { Button } from './ui/Button';
import { 
  Edit2, 
  Trash2, 
  ArrowUpDown, 
  ArrowUp, 
  ArrowDown,
  Car,
  Calendar,
  Hash
} from 'lucide-react';
import { 
  formatDate, 
  getStatusColor, 
  getStatusIcon, 
  canDeleteVehicle,
  sortVehicles 
} from '../utils/vehicleUtils';

interface VehicleTableProps {
  vehicles: Vehicle[];
  onEdit: (vehicle: Vehicle) => void;
  onDelete: (vehicle: Vehicle) => void;
  loading?: boolean;
}

export const VehicleTable: React.FC<VehicleTableProps> = ({
  vehicles,
  onEdit,
  onDelete,
  loading = false
}) => {
  const [sortConfig, setSortConfig] = useState<SortConfig>({
    key: 'createdAt',
    direction: 'desc'
  });

  const handleSort = (key: keyof Vehicle) => {
    setSortConfig(prev => ({
      key,
      direction: prev.key === key && prev.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const getSortIcon = (key: keyof Vehicle) => {
    if (sortConfig.key !== key) {
      return <ArrowUpDown className="h-4 w-4 text-gray-400" />;
    }
    return sortConfig.direction === 'asc' 
      ? <ArrowUp className="h-4 w-4 text-primary-600" />
      : <ArrowDown className="h-4 w-4 text-primary-600" />;
  };

  const getStatusBadgeVariant = (status: VehicleStatus) => {
    switch (status) {
      case VehicleStatus.AVAILABLE:
        return 'success';
      case VehicleStatus.IN_USE:
        return 'info';
      case VehicleStatus.MAINTENANCE:
        return 'warning';
      default:
        return 'default';
    }
  };

  const sortedVehicles = sortVehicles(vehicles, sortConfig);

  if (loading) {
    return (
      <div className="overflow-hidden">
        <div className="bg-gradient-to-r from-white/80 to-blue-50/30 p-8 text-center">
          <div className="flex flex-col items-center space-y-4">
            <div className="relative">
              <div className="w-16 h-16 border-4 border-blue-200 rounded-full animate-spin">
                <div className="absolute top-0 left-0 w-16 h-16 border-4 border-transparent border-t-blue-600 rounded-full animate-spin"></div>
              </div>
              <Car className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 h-6 w-6 text-blue-600" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-gray-900">Loading Fleet Data</h3>
              <p className="text-gray-600 loading-dots">Fetching vehicle information</p>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (vehicles.length === 0) {
    return (
      <div className="bg-gradient-to-br from-white to-gray-50 rounded-2xl border border-gray-200/50">
        <div className="p-16 text-center">
          <div className="relative">
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-24 h-24 bg-gradient-to-r from-blue-100 to-indigo-100 rounded-full animate-pulse"></div>
            </div>
            <Car className="relative mx-auto h-12 w-12 text-blue-500 z-10" />
          </div>
          <h3 className="mt-6 text-lg font-semibold text-gray-900">No vehicles found</h3>
          <p className="mt-2 text-gray-600 max-w-sm mx-auto">
            Your fleet is empty. Start by adding your first vehicle to begin managing your fleet.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="overflow-hidden">
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200/50">
          <thead className="bg-gradient-to-r from-gray-50 to-blue-50/30">
            <tr>
              <th
                className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-blue-50/50 transition-colors duration-200 rounded-tl-lg"
                onClick={() => handleSort('id')}
              >
                <div className="flex items-center space-x-2 group">
                  <Hash className="h-4 w-4 text-gray-500 group-hover:text-blue-600 transition-colors" />
                  <span>ID</span>
                  {getSortIcon('id')}
                </div>
              </th>
              <th
                className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-blue-50/50 transition-colors duration-200"
                onClick={() => handleSort('licensePlate')}
              >
                <div className="flex items-center space-x-2 group">
                  <Car className="h-4 w-4 text-gray-500 group-hover:text-blue-600 transition-colors" />
                  <span>License Plate</span>
                  {getSortIcon('licensePlate')}
                </div>
              </th>
              <th
                className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-blue-50/50 transition-colors duration-200"
                onClick={() => handleSort('status')}
              >
                <div className="flex items-center space-x-2 group">
                  <span>Status</span>
                  {getSortIcon('status')}
                </div>
              </th>
              <th
                className="px-6 py-4 text-left text-xs font-semibold text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-blue-50/50 transition-colors duration-200"
                onClick={() => handleSort('createdAt')}
              >
                <div className="flex items-center space-x-2 group">
                  <Calendar className="h-4 w-4 text-gray-500 group-hover:text-blue-600 transition-colors" />
                  <span>Created At</span>
                  {getSortIcon('createdAt')}
                </div>
              </th>
              <th className="px-6 py-4 text-right text-xs font-semibold text-gray-700 uppercase tracking-wider rounded-tr-lg">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white/50 backdrop-blur-sm divide-y divide-gray-200/50">
            {sortedVehicles.map((vehicle, index) => (
              <tr 
                key={vehicle.id} 
                className="hover:bg-blue-50/30 transition-all duration-200 group"
                style={{ animationDelay: `${index * 50}ms` }}
              >
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="w-2 h-2 bg-blue-400 rounded-full mr-3 opacity-0 group-hover:opacity-100 transition-opacity duration-200"></div>
                    <span className="text-sm text-gray-900 font-mono bg-gray-100 px-2 py-1 rounded-md">
                      {vehicle.id.slice(0, 8)}...
                    </span>
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <div className="flex items-center">
                    <div className="text-sm font-semibold text-gray-900 bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                      {vehicle.licensePlate}
                    </div>
                  </div>
                </td>
                <td className="px-6 py-5 whitespace-nowrap">
                  <Badge variant={getStatusBadgeVariant(vehicle.status)} className="shadow-sm">
                    <span className="mr-1">{getStatusIcon(vehicle.status)}</span>
                    {vehicle.status}
                  </Badge>
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-sm text-gray-600">
                  {formatDate(vehicle.createdAt)}
                </td>
                <td className="px-6 py-5 whitespace-nowrap text-right text-sm font-medium">
                  <div className="flex justify-end space-x-2 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
                    <Button
                      variant="secondary"
                      size="sm"
                      onClick={() => onEdit(vehicle)}
                      className="p-2 bg-white/80 hover:bg-white shadow-sm border-gray-200/50"
                    >
                      <Edit2 className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="danger"
                      size="sm"
                      onClick={() => onDelete(vehicle)}
                      disabled={!canDeleteVehicle(vehicle)}
                      className="p-2 shadow-sm"
                      title={
                        !canDeleteVehicle(vehicle)
                          ? `Cannot delete vehicle with status: ${vehicle.status}`
                          : 'Delete vehicle'
                      }
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
