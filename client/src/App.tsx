import React, { useState } from 'react';
import { Vehicle, CreateVehicleRequest, UpdateVehicleRequest, FilterConfig } from './types/vehicle';
import { useVehicles } from './hooks/useVehicles';
import { filterVehicles } from './utils/vehicleUtils';

// Components
import { VehicleTable } from './components/VehicleTable';
import { VehicleForm } from './components/VehicleForm';
import { VehicleStats } from './components/VehicleStats';
import { VehicleFilters } from './components/VehicleFilters';
import { DeleteConfirmationModal } from './components/DeleteConfirmationModal';
import { Modal } from './components/ui/Modal';
import { Button } from './components/ui/Button';
import { Alert } from './components/ui/Alert';

// Icons
import { Plus, RefreshCw, Car } from 'lucide-react';

function App() {
  const {
    vehicles,
    stats,
    loading,
    error,
    createVehicle,
    updateVehicle,
    deleteVehicle,
    refreshVehicles,
    clearError
  } = useVehicles();

  // Modal states
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Filter state
  const [filters, setFilters] = useState<FilterConfig>({
    status: 'all',
    search: ''
  });

  // Handle create vehicle
  const handleCreateVehicle = async (data: CreateVehicleRequest) => {
    setIsSubmitting(true);
    try {
      await createVehicle(data);
      setIsCreateModalOpen(false);
      clearError(); // Clear any previous errors
    } catch (error) {
      // Error will be handled by the form component
      throw error; // Re-throw so form can catch it
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle edit vehicle
  const handleEditVehicle = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setIsEditModalOpen(true);
  };

  const handleUpdateVehicle = async (data: UpdateVehicleRequest) => {
    if (!selectedVehicle) return;
    
    setIsSubmitting(true);
    try {
      await updateVehicle(selectedVehicle.id, data);
      setIsEditModalOpen(false);
      setSelectedVehicle(null);
      clearError(); // Clear any previous errors
    } catch (error) {
      // Error will be handled by the form component
      throw error; // Re-throw so form can catch it
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle delete vehicle
  const handleDeleteVehicle = (vehicle: Vehicle) => {
    setSelectedVehicle(vehicle);
    setIsDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!selectedVehicle) return;
    
    setIsSubmitting(true);
    try {
      await deleteVehicle(selectedVehicle.id);
      setIsDeleteModalOpen(false);
      setSelectedVehicle(null);
    } catch (error) {
      // Error is handled by the hook
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle modal closures
  const handleCloseCreateModal = () => {
    setIsCreateModalOpen(false);
    clearError();
  };

  const handleCloseEditModal = () => {
    setIsEditModalOpen(false);
    setSelectedVehicle(null);
    clearError();
  };

  const handleCloseDeleteModal = () => {
    setIsDeleteModalOpen(false);
    setSelectedVehicle(null);
    clearError();
  };

  // Handle filters
  const handleFiltersChange = (newFilters: FilterConfig) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({ status: 'all', search: '' });
  };

  // Filter vehicles based on current filters
  const filteredVehicles = filterVehicles(vehicles, filters);

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-indigo-50 bg-mesh relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Floating Circles */}
        <div className="absolute top-10 left-10 w-72 h-72 bg-gradient-to-r from-blue-400/20 to-purple-400/20 rounded-full blur-3xl animate-float"></div>
        <div className="absolute top-1/3 right-10 w-96 h-96 bg-gradient-to-r from-indigo-400/15 to-pink-400/15 rounded-full blur-3xl animate-float" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-20 left-1/4 w-80 h-80 bg-gradient-to-r from-cyan-400/20 to-blue-400/20 rounded-full blur-3xl animate-float" style={{animationDelay: '4s'}}></div>
        
        {/* Grid Pattern */}
        <div className="absolute inset-0 opacity-[0.02]">
          <div className="absolute inset-0" style={{
            backgroundImage: `
              linear-gradient(rgba(59, 130, 246, 0.1) 1px, transparent 1px),
              linear-gradient(90deg, rgba(59, 130, 246, 0.1) 1px, transparent 1px)
            `,
            backgroundSize: '50px 50px'
          }}></div>
        </div>
        
        {/* Animated Car Icons */}
        <div className="absolute top-1/4 left-1/3 opacity-10">
          <div className="w-8 h-8 text-blue-500 animate-pulse" style={{animationDelay: '1s', animationDuration: '3s'}}>
            🚗
          </div>
        </div>
        <div className="absolute top-2/3 right-1/4 opacity-10">
          <div className="w-6 h-6 text-indigo-500 animate-pulse" style={{animationDelay: '3s', animationDuration: '4s'}}>
            🚙
          </div>
        </div>
        <div className="absolute bottom-1/3 left-1/2 opacity-10">
          <div className="w-7 h-7 text-purple-500 animate-pulse" style={{animationDelay: '5s', animationDuration: '2s'}}>
            🚐
          </div>
        </div>
        
        {/* Geometric Shapes */}
        <div className="absolute top-20 right-1/3 w-4 h-4 bg-blue-400/20 rotate-45 animate-pulse" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-40 right-20 w-6 h-6 bg-indigo-400/15 rounded-full animate-pulse" style={{animationDelay: '4s'}}></div>
        <div className="absolute top-1/2 left-20 w-3 h-3 bg-purple-400/25 rotate-12 animate-pulse" style={{animationDelay: '6s'}}></div>
        
        {/* Floating Particles */}
        <div className="absolute top-32 left-1/4 w-2 h-2 bg-blue-300/30 rounded-full" style={{animation: 'floatSlow 8s ease-in-out infinite', animationDelay: '1s'}}></div>
        <div className="absolute top-1/2 right-1/3 w-1.5 h-1.5 bg-indigo-300/40 rounded-full" style={{animation: 'floatSlow 10s ease-in-out infinite', animationDelay: '3s'}}></div>
        <div className="absolute bottom-1/4 left-1/3 w-2.5 h-2.5 bg-purple-300/25 rounded-full" style={{animation: 'floatSlow 12s ease-in-out infinite', animationDelay: '5s'}}></div>
        
        {/* Subtle Lines */}
        <div className="absolute top-0 left-1/4 w-px h-full bg-gradient-to-b from-transparent via-blue-200/20 to-transparent"></div>
        <div className="absolute top-0 right-1/3 w-px h-full bg-gradient-to-b from-transparent via-indigo-200/15 to-transparent"></div>
        
        {/* Animated Orbs */}
        <div className="absolute top-16 right-16 w-20 h-20 bg-gradient-to-br from-blue-300/10 to-purple-300/10 rounded-full blur-xl animate-float-slow"></div>
        <div className="absolute bottom-32 left-16 w-16 h-16 bg-gradient-to-br from-indigo-300/15 to-cyan-300/15 rounded-full blur-lg animate-float-slow" style={{animationDelay: '3s'}}></div>
        
        {/* Sparkle Effects */}
        <div className="absolute top-1/3 left-1/2 w-1 h-1 bg-yellow-400/60 rounded-full animate-ping" style={{animationDelay: '2s'}}></div>
        <div className="absolute bottom-1/2 right-1/4 w-0.5 h-0.5 bg-blue-400/80 rounded-full animate-ping" style={{animationDelay: '4s'}}></div>
        <div className="absolute top-2/3 left-1/5 w-1.5 h-1.5 bg-purple-400/50 rounded-full animate-ping" style={{animationDelay: '6s'}}></div>
      </div>
      {/* Navigation Header */}
      <nav className="bg-white/80 backdrop-blur-md border-b border-gray-200/50 sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-3">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl shadow-lg">
                <Car className="h-6 w-6 text-white" />
              </div>
              <div>
                <h1 className="text-xl font-bold bg-gradient-to-r from-gray-900 to-gray-700 bg-clip-text text-transparent">
                  Vehicle Fleet Manager
                </h1>
              </div>
            </div>
            <div className="flex items-center space-x-3">
              <Button
                variant="secondary"
                onClick={refreshVehicles}
                disabled={loading}
                className="flex items-center space-x-2 bg-white/70 hover:bg-white/90 border-gray-200/50"
              >
                <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
                <span className="hidden sm:inline">Refresh</span>
              </Button>
              <Button
                onClick={() => setIsCreateModalOpen(true)}
                className="flex items-center space-x-2 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 shadow-lg"
              >
                <Plus className="h-4 w-4" />
                <span>Add Vehicle</span>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Hero Section */}
        <div className="mb-8 relative">
          <div className="text-center mb-8 relative z-10">
            {/* Decorative Elements */}
            <div className="absolute -top-4 left-1/2 transform -translate-x-1/2 w-24 h-1 bg-gradient-to-r from-blue-500 to-indigo-500 rounded-full opacity-60"></div>
            
            <h2 className="text-4xl md:text-5xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-indigo-800 bg-clip-text text-transparent mb-4 relative">
              Fleet Management Dashboard
              {/* Subtle glow effect */}
              <div className="absolute inset-0 text-4xl md:text-5xl font-bold bg-gradient-to-r from-blue-500/20 via-indigo-500/20 to-purple-500/20 bg-clip-text text-transparent blur-sm -z-10">
                Fleet Management Dashboard
              </div>
            </h2>
            
            <div className="flex items-center justify-center space-x-2 mb-4">
              <div className="w-2 h-2 bg-blue-400 rounded-full animate-pulse"></div>
              <div className="w-1 h-1 bg-indigo-400 rounded-full animate-pulse" style={{animationDelay: '0.5s'}}></div>
              <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse" style={{animationDelay: '1s'}}></div>
            </div>
            
            <p className="text-lg text-gray-600 max-w-2xl mx-auto leading-relaxed">
              Efficiently manage your vehicle fleet with <span className="text-blue-600 font-semibold">real-time tracking</span>, 
              <span className="text-indigo-600 font-semibold"> status updates</span>, and 
              <span className="text-purple-600 font-semibold"> comprehensive analytics</span>
            </p>
            
            {/* Bottom decorative line */}
            <div className="absolute -bottom-4 left-1/2 transform -translate-x-1/2 w-16 h-0.5 bg-gradient-to-r from-transparent via-blue-400 to-transparent"></div>
          </div>
        </div>

        {/* Error Alert - Only show when no modals are open */}
        {error && !isCreateModalOpen && !isEditModalOpen && !isDeleteModalOpen && (
          <div className="mb-6">
            <div className="animate-slide-up">
              <Alert
                type="error"
                message={error}
                onClose={clearError}
              />
            </div>
          </div>
        )}

        {/* Stats */}
        <div className="mb-8">
          <VehicleStats stats={stats} loading={loading} />
        </div>

        {/* Main Content Card */}
        <div className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-xl border border-white/20 overflow-hidden">
          {/* Filters Section */}
          <div className="p-6 bg-gradient-to-r from-white/50 to-blue-50/30 border-b border-gray-200/50">
            <VehicleFilters
              filters={filters}
              onFiltersChange={handleFiltersChange}
              onClearFilters={handleClearFilters}
            />
          </div>

          {/* Results Summary */}
          {!loading && (
            <div className="px-6 py-3 bg-gray-50/50 border-b border-gray-200/50">
              <div className="flex items-center justify-between">
                <p className="text-sm font-medium text-gray-700">
                  Showing <span className="text-blue-600 font-semibold">{filteredVehicles.length}</span> of <span className="text-gray-900 font-semibold">{vehicles.length}</span> vehicles
                </p>
                <div className="flex items-center space-x-2 text-xs text-gray-500">
                  <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                  <span>Live Data</span>
                </div>
              </div>
            </div>
          )}

          {/* Vehicle Table */}
          <div className="overflow-hidden">
            <VehicleTable
              vehicles={filteredVehicles}
              onEdit={handleEditVehicle}
              onDelete={handleDeleteVehicle}
              loading={loading}
            />
          </div>
        </div>

        {/* Create Vehicle Modal */}
        <Modal
          isOpen={isCreateModalOpen}
          onClose={handleCloseCreateModal}
          title="Add New Vehicle"
        >
          <VehicleForm
            onSubmit={handleCreateVehicle}
            onCancel={handleCloseCreateModal}
            loading={isSubmitting}
          />
        </Modal>

        {/* Edit Vehicle Modal */}
        <Modal
          isOpen={isEditModalOpen}
          onClose={handleCloseEditModal}
          title="Edit Vehicle"
        >
          <VehicleForm
            vehicle={selectedVehicle || undefined}
            onSubmit={handleUpdateVehicle}
            onCancel={handleCloseEditModal}
            loading={isSubmitting}
          />
        </Modal>

        {/* Delete Confirmation Modal */}
        <DeleteConfirmationModal
          isOpen={isDeleteModalOpen}
          vehicle={selectedVehicle}
          onConfirm={handleConfirmDelete}
          onCancel={handleCloseDeleteModal}
          loading={isSubmitting}
        />
      </div>

      {/* Footer */}
      <footer className="mt-16 border-t border-gray-200/50 bg-white/30 backdrop-blur-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col md:flex-row items-center justify-between">
            <div className="flex items-center space-x-3 mb-4 md:mb-0">
              <div className="p-2 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl shadow-lg animate-float">
                <Car className="h-5 w-5 text-white" />
              </div>
              <div>
                <h3 className="text-lg font-bold gradient-text">Vehicle Fleet Manager</h3>
                <p className="text-sm text-gray-600">Professional fleet management solution</p>
              </div>
            </div>
            <div className="flex items-center space-x-6 text-sm text-gray-600">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse"></div>
                <span>System Online</span>
              </div>
              <div className="hidden sm:block">
                Built with React & TypeScript
              </div>
              <div className="text-xs">
                © 2024 Fleet Manager
              </div>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}

export default App;
