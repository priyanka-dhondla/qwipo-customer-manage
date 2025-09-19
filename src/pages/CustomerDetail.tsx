import React from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { useQuery } from "react-query";
import {
  ArrowLeft,
  Edit,
  Trash2,
  Plus,
  MapPin,
  User,
  Phone,
  Mail,
  Calendar,
} from "lucide-react";
import { customersApi, addressesApi, Address } from "../services/api";

const CustomerDetail: React.FC = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const {
    data: customerResponse,
    isLoading,
    isError,
    error,
    refetch,
  } = useQuery(["customer", id], () => customersApi.getById(Number(id)), {
    enabled: Boolean(id),
    refetchOnMount: "always", // 👈 ensures data refresh on navigation
  });

  const customer = customerResponse?.data?.data;

  const handleDeleteCustomer = async () => {
    if (
      window.confirm(
        `Are you sure you want to delete ${customer?.first_name} ${customer?.last_name}?`
      )
    ) {
      try {
        await customersApi.delete(Number(id));
        navigate("/customers");
      } catch (error) {
        console.error("Error deleting customer:", error);
        alert("Failed to delete customer. Please try again.");
      }
    }
  };

  const handleDeleteAddress = async (addressId: number) => {
    if (window.confirm("Are you sure you want to delete this address?")) {
      try {
        await addressesApi.delete(addressId);
        refetch(); // Refresh customer data to update addresses
      } catch (error) {
        console.error("Error deleting address:", error);
        alert("Failed to delete address. Please try again.");
      }
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (isError || !customer) {
    return (
      <div className="text-center py-12">
        <h3 className="text-lg font-medium text-gray-900 mb-2">
          Customer not found
        </h3>
        <p className="text-gray-600 mb-4">
          The customer you're looking for doesn't exist or may have been
          deleted.
        </p>
        <Link
          to="/customers"
          className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Customers
        </Link>
      </div>
    );
  }

  const addresses = customer.addresses || [];
  const primaryAddress = addresses.find((addr: Address) => addr.is_primary);

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <button
            onClick={() => navigate("/customers")}
            className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
          >
            <ArrowLeft className="h-4 w-4 mr-2" />
            Back to Customers
          </button>

          <div className="flex items-center space-x-4">
            <div className="bg-blue-100 rounded-full p-3">
              <User className="h-8 w-8 text-blue-600" />
            </div>
            <div>
              <h1 className="text-3xl font-bold text-gray-900">
                {customer.first_name} {customer.last_name}
              </h1>
              <p className="text-gray-600">Customer ID: {customer.id}</p>
            </div>
          </div>
        </div>

        <div className="flex space-x-3">
          <Link
            to={`/customers/${customer.id}/edit`}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700"
          >
            <Edit className="h-4 w-4 mr-2" />
            Edit Customer
          </Link>

          <button
            onClick={handleDeleteCustomer}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-red-600 hover:bg-red-700"
          >
            <Trash2 className="h-4 w-4 mr-2" />
            Delete Customer
          </button>
        </div>
      </div>

      {/* Customer Information */}
      <div className="bg-white shadow-lg rounded-lg p-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">
          Customer Information
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <div className="flex items-center">
              <User className="h-5 w-5 text-gray-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-900">Full Name</p>
                <p className="text-gray-600">
                  {customer.first_name} {customer.last_name}
                </p>
              </div>
            </div>

            <div className="flex items-center">
              <Phone className="h-5 w-5 text-gray-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Phone Number
                </p>
                <p className="text-gray-600">{customer.phone}</p>
              </div>
            </div>

            {customer.email && (
              <div className="flex items-center">
                <Mail className="h-5 w-5 text-gray-400 mr-3" />
                <div>
                  <p className="text-sm font-medium text-gray-900">
                    Email Address
                  </p>
                  <p className="text-gray-600">{customer.email}</p>
                </div>
              </div>
            )}
          </div>

          <div className="space-y-4">
            <div className="flex items-center">
              <Calendar className="h-5 w-5 text-gray-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Created Date
                </p>
                <p className="text-gray-600">
                  {new Date(customer.created_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex items-center">
              <Calendar className="h-5 w-5 text-gray-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Last Updated
                </p>
                <p className="text-gray-600">
                  {new Date(customer.updated_at).toLocaleDateString()}
                </p>
              </div>
            </div>

            <div className="flex items-center">
              <MapPin className="h-5 w-5 text-gray-400 mr-3" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Total Addresses
                </p>
                <p className="text-gray-600">
                  {addresses.length}{" "}
                  {addresses.length === 1 ? "address" : "addresses"}
                  {addresses.length === 1 && (
                    <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-orange-100 text-orange-800">
                      Only One Address
                    </span>
                  )}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Addresses */}
      <div className="bg-white shadow-lg rounded-lg p-6">
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-xl font-semibold text-gray-900">Addresses</h2>
          <Link
            to={`/customers/${customer.id}/addresses/new`}
            className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
          >
            <Plus className="h-4 w-4 mr-2" />
            Add Address
          </Link>
        </div>

        {addresses.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {addresses.map((address: Address) => (
              <div
                key={address.id}
                className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow duration-200"
              >
                <div className="flex justify-between items-start mb-3">
                  <div className="flex items-center">
                    <MapPin className="h-5 w-5 text-gray-400 mr-2" />
                    <span className="font-medium text-gray-900">
                      Address {address.id}
                    </span>
                    {address.is_primary && (
                      <span className="ml-2 inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                        Primary
                      </span>
                    )}
                  </div>

                  <div className="flex space-x-2">
                    <Link
                      to={`/customers/${customer.id}/addresses/${address.id}/edit`}
                      className="text-yellow-600 hover:text-yellow-800"
                    >
                      <Edit className="h-4 w-4" />
                    </Link>
                    <button
                      onClick={() => handleDeleteAddress(address.id)}
                      className="text-red-600 hover:text-red-800"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                <div className="text-sm text-gray-600 space-y-1">
                  <p>{address.address_line1}</p>
                  {address.address_line2 && <p>{address.address_line2}</p>}
                  <p>
                    {address.city}, {address.state} - {address.pin_code}
                  </p>
                  <p>{address.country}</p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8">
            <MapPin className="mx-auto h-12 w-12 text-gray-400 mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              No addresses found
            </h3>
            <p className="text-gray-600 mb-4">
              This customer doesn't have any addresses yet.
            </p>
            <Link
              to={`/customers/${customer.id}/addresses/new`}
              className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add First Address
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};

export default CustomerDetail;
