import React from 'react';
import { VehicleStatus, FilterConfig } from '../types/vehicle';
import { Input } from './ui/Input';
import { Select } from './ui/Select';
import { Button } from './ui/Button';
import { Search, X } from 'lucide-react';

interface VehicleFiltersProps {
  filters: FilterConfig;
  onFiltersChange: (filters: FilterConfig) => void;
  onClearFilters: () => void;
}

export const VehicleFilters: React.FC<VehicleFiltersProps> = ({
  filters,
  onFiltersChange,
  onClearFilters
}) => {
  const statusOptions = [
    { value: 'all', label: 'All Statuses' },
    ...Object.values(VehicleStatus).map(status => ({
      value: status,
      label: status
    }))
  ];

  const handleSearchChange = (value: string) => {
    onFiltersChange({ ...filters, search: value });
  };

  const handleStatusChange = (value: string) => {
    onFiltersChange({ 
      ...filters, 
      status: value === 'all' ? 'all' : value as VehicleStatus 
    });
  };

  const hasActiveFilters = filters.search || (filters.status && filters.status !== 'all');

  return (
    <div className="relative">
      <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-end">
        <div className="flex-1 min-w-0">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Search Vehicles
          </label>
          <div className="relative group">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400 group-focus-within:text-blue-500 transition-colors" />
            <Input
              placeholder="Search by license plate..."
              value={filters.search || ''}
              onChange={(e) => handleSearchChange(e.target.value)}
              className="pl-11 bg-white/80 backdrop-blur-sm border-gray-200/50 focus:bg-white focus:border-blue-300 focus:ring-blue-200 transition-all duration-200"
            />
          </div>
        </div>
        
        <div className="w-full sm:w-48">
          <label className="block text-sm font-medium text-gray-700 mb-2">
            Filter by Status
          </label>
          <Select
            options={statusOptions}
            value={filters.status || 'all'}
            onChange={(e) => handleStatusChange(e.target.value)}
            placeholder="Filter by status"
            className="bg-white/80 backdrop-blur-sm border-gray-200/50 focus:bg-white focus:border-blue-300 focus:ring-blue-200 transition-all duration-200"
          />
        </div>
        
        {hasActiveFilters && (
          <div className="flex items-end">
            <Button
              variant="secondary"
              onClick={onClearFilters}
              className="flex items-center space-x-2 bg-white/80 hover:bg-white border-gray-200/50 shadow-sm"
            >
              <X className="h-4 w-4" />
              <span>Clear</span>
            </Button>
          </div>
        )}
      </div>
      
      {hasActiveFilters && (
        <div className="mt-4 flex flex-wrap gap-2 animate-slide-up">
          {filters.search && (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-gradient-to-r from-blue-100 to-indigo-100 text-blue-800 border border-blue-200 shadow-sm">
              <Search className="h-3 w-3 mr-1.5" />
              Search: "{filters.search}"
            </span>
          )}
          {filters.status && filters.status !== 'all' && (
            <span className="inline-flex items-center px-3 py-1.5 rounded-full text-sm font-medium bg-gradient-to-r from-purple-100 to-pink-100 text-purple-800 border border-purple-200 shadow-sm">
              <div className="w-2 h-2 bg-purple-500 rounded-full mr-1.5"></div>
              Status: {filters.status}
            </span>
          )}
        </div>
      )}
    </div>
  );
};
