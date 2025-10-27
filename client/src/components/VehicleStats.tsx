import React from 'react';
import { VehicleStats as VehicleStatsType } from '../types/vehicle';
import { Car, CheckCircle, Play, Wrench } from 'lucide-react';

interface VehicleStatsProps {
  stats: VehicleStatsType | null;
  loading?: boolean;
}

export const VehicleStats: React.FC<VehicleStatsProps> = ({ stats, loading = false }) => {
  if (loading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
            <div className="animate-pulse">
              <div className="h-4 bg-gray-200 rounded w-1/2 mb-2"></div>
              <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (!stats) {
    return null;
  }

  const statCards = [
    {
      title: 'Total Vehicles',
      value: stats.total,
      icon: Car,
      color: 'text-gray-600',
      bgColor: 'bg-gray-100',
    },
    {
      title: 'Available',
      value: stats.available,
      icon: CheckCircle,
      color: 'text-success-600',
      bgColor: 'bg-success-100',
    },
    {
      title: 'In Use',
      value: stats.inUse,
      icon: Play,
      color: 'text-primary-600',
      bgColor: 'bg-primary-100',
    },
    {
      title: 'Maintenance',
      value: `${stats.maintenance} / ${stats.maxMaintenanceAllowed}`,
      icon: Wrench,
      color: 'text-warning-600',
      bgColor: 'bg-warning-100',
      subtitle: `${stats.maintenancePercentage}% of fleet`,
      warning: stats.maintenance >= stats.maxMaintenanceAllowed,
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statCards.map((stat, index) => (
        <div
          key={index}
          className={`group relative overflow-hidden rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:-translate-y-1 ${
            stat.warning 
              ? 'bg-gradient-to-br from-amber-50 to-orange-100 border-2 border-amber-200' 
              : 'bg-gradient-to-br from-white to-gray-50 border border-gray-200/50'
          }`}
        >
          {/* Background Pattern */}
          <div className="absolute inset-0 opacity-5">
            <div className="absolute inset-0 bg-gradient-to-br from-transparent via-white to-transparent"></div>
          </div>
          
          {/* Content */}
          <div className="relative p-6">
            <div className="flex items-center justify-between mb-4">
              <div className={`p-3 rounded-xl shadow-lg ${stat.bgColor} group-hover:scale-110 transition-transform duration-300`}>
                <stat.icon className={`h-6 w-6 ${stat.color}`} />
              </div>
              {stat.warning && (
                <div className="animate-pulse">
                  <div className="w-3 h-3 bg-amber-400 rounded-full"></div>
                </div>
              )}
            </div>
            
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">{stat.title}</p>
              <p className={`text-3xl font-bold mb-1 ${stat.warning ? 'text-amber-700' : 'text-gray-900'}`}>
                {stat.value}
              </p>
              {stat.subtitle && (
                <p className={`text-sm ${stat.warning ? 'text-amber-600' : 'text-gray-500'}`}>
                  {stat.subtitle}
                </p>
              )}
            </div>
            
            {stat.warning && (
              <div className="mt-4 px-3 py-2 bg-amber-100 rounded-lg border border-amber-200">
                <div className="flex items-center space-x-2 text-sm text-amber-800 font-medium">
                  <span>⚠️</span>
                  <span>Maintenance limit reached</span>
                </div>
              </div>
            )}
          </div>
          
          {/* Hover Effect */}
          <div className="absolute inset-0 bg-gradient-to-r from-blue-500/0 to-indigo-500/0 group-hover:from-blue-500/5 group-hover:to-indigo-500/5 transition-all duration-300"></div>
        </div>
      ))}
    </div>
  );
};
