import React, { useState } from "react";
import { useQuery } from "react-query";
import { Link } from "react-router-dom";
import { Plus, Users, AlertCircle } from "lucide-react";
import { customersApi } from "../services/api";
import CustomerCard from "../components/CustomerCard";
import Pagination from "../components/Pagination";
import SearchFiltersComponent from "../components/SearchFilters"; // Import default component
import { SearchFilters as SearchFiltersType } from "../services/api"; // Import type separately

const CustomerList: React.FC = () => {
  const [filters, setFilters] = useState<SearchFiltersType>({
    page: 1,
    limit: 10,
    sort_by: "created_at",
    order: "DESC",
  });

  const {
    data: response,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery(
    ["customers", JSON.stringify(filters)], // stringify ensures query key changes trigger
    () => customersApi.getAll(filters),
    {
      keepPreviousData: true,
      refetchOnMount: "always", // 👈 ensures data refresh on navigation
    }
  );

  const customers = response?.data?.data || [];

  const pagination = response?.data?.pagination || {
    page: 1,
    limit: 10,
    total: 0,
    pages: 0,
  };

  const handleFiltersChange = (newFilters: SearchFiltersType) => {
    setFilters(newFilters);
  };

  const handleClearFilters = () => {
    setFilters({
      page: 1,
      limit: 10,
      sort_by: "created_at",
      order: "DESC",
    });
  };

  const handlePageChange = (page: number) => {
    setFilters((prev) => ({ ...prev, page }));
  };

  const handleLimitChange = (limit: number) => {
    setFilters((prev) => ({ ...prev, limit, page: 1 }));
  };

  const handleDeleteCustomer = async (customerId: number) => {
    try {
      await customersApi.delete(customerId);
      refetch();
    } catch (error) {
      console.error("Error deleting customer:", error);
      alert("Failed to delete customer. Please try again.");
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (isError) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <AlertCircle className="mx-auto h-12 w-12 text-red-500 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            Failed to load customers
          </h3>
          <p className="text-gray-600 mb-4">
            {(error as any)?.response?.data?.message ||
              "An unexpected error occurred"}
          </p>
          <button
            onClick={() => refetch()}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            Try Again
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">
            Customer Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage your customers and their addresses
          </p>
        </div>
        <Link
          to="/customers/new"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 transition-colors duration-200"
        >
          <Plus className="h-5 w-5 mr-2" />
          Add New Customer
        </Link>
      </div>

      {/* Search and Filters */}
      <SearchFiltersComponent
        filters={filters}
        onFiltersChange={handleFiltersChange}
        onClearFilters={handleClearFilters}
      />

      {/* Results Summary */}
      <div className="flex items-center justify-between">
        <div className="flex items-center text-sm text-gray-600">
          <Users className="h-5 w-5 mr-2" />
          <span>
            {pagination.total}{" "}
            {pagination.total === 1 ? "customer" : "customers"} found
          </span>
        </div>
      </div>

      {/* Customer Grid */}
      {customers.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {customers.map((customer) => (
            <CustomerCard
              key={customer.id}
              customer={customer}
              onDelete={handleDeleteCustomer}
            />
          ))}
        </div>
      ) : (
        <div className="text-center py-12">
          <Users className="mx-auto h-12 w-12 text-gray-400 mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">
            No customers found
          </h3>
          <p className="text-gray-600 mb-4">
            {Object.values(filters).some(
              (value) =>
                value &&
                value !== 1 &&
                value !== 10 &&
                value !== "created_at" &&
                value !== "DESC"
            )
              ? "Try adjusting your search filters"
              : "Get started by adding your first customer"}
          </p>
          <Link
            to="/customers/new"
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
          >
            <Plus className="h-5 w-5 mr-2" />
            Add New Customer
          </Link>
        </div>
      )}

      {/* Pagination */}
      {customers.length > 0 && (
        <Pagination
          currentPage={pagination.page}
          totalPages={pagination.pages}
          total={pagination.total}
          limit={pagination.limit}
          onPageChange={handlePageChange}
          onLimitChange={handleLimitChange}
        />
      )}
    </div>
  );
};

export default CustomerList;
