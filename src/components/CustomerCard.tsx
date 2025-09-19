import React from "react";
import { Link } from "react-router-dom";
import { User, Phone, Mail, MapPin, Edit, Trash2, Eye } from "lucide-react";
import { Customer } from "../services/api";

interface CustomerCardProps {
  customer: Customer;
  onDelete: (id: number) => void;
}

const CustomerCard: React.FC<CustomerCardProps> = ({ customer, onDelete }) => {
  const handleDelete = () => {
    if (
      window.confirm(
        `Are you sure you want to delete ${customer.first_name} ${customer.last_name}?`
      )
    ) {
      onDelete(customer.id);
    }
  };

  const addressCount = customer.addresses?.length || 0;
  const primaryAddress = customer.addresses?.find((addr) => addr.is_primary);

  return (
    <div className="bg-white rounded-lg shadow-md border border-gray-200 p-6 hover:shadow-lg transition-shadow duration-200">
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center space-x-3">
          <div className="bg-blue-100 rounded-full p-2">
            <User className="h-6 w-6 text-blue-600" />
          </div>
          <div>
            <h3 className="text-lg font-semibold text-gray-900">
              {customer.first_name} {customer.last_name}
            </h3>
            <p className="text-sm text-gray-500">ID: {customer.id}</p>
          </div>
        </div>

        <div className="flex space-x-2">
          <Link
            to={`/customers/${customer.id}`}
            className="inline-flex items-center p-2 text-blue-600 hover:bg-blue-100 rounded-md transition-colors duration-200"
            title="View Details"
          >
            <Eye className="h-4 w-4" />
          </Link>

          <Link
            to={`/customers/${customer.id}/edit`}
            className="inline-flex items-center p-2 text-yellow-600 hover:bg-yellow-100 rounded-md transition-colors duration-200"
            title="Edit Customer"
          >
            <Edit className="h-4 w-4" />
          </Link>

          <button
            onClick={handleDelete}
            className="inline-flex items-center p-2 text-red-600 hover:bg-red-100 rounded-md transition-colors duration-200"
            title="Delete Customer"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2 mb-4">
        <div className="flex items-center text-gray-600">
          <Phone className="h-4 w-4 mr-2" />
          <span className="text-sm">{customer.phone}</span>
        </div>

        {customer.email && (
          <div className="flex items-center text-gray-600">
            <Mail className="h-4 w-4 mr-2" />
            <span className="text-sm">{customer.email}</span>
          </div>
        )}

        {primaryAddress && (
          <div className="flex items-center text-gray-600">
            <MapPin className="h-4 w-4 mr-2" />
            <span className="text-sm">
              {primaryAddress.city}, {primaryAddress.state} -{" "}
              {primaryAddress.pin_code}
            </span>
          </div>
        )}
      </div>

      <div className="flex justify-between items-center pt-4 border-t border-gray-200">
        <div className="text-sm text-gray-500">
          {addressCount > 0 ? (
            <span
              className={`inline-flex items-center px-2 py-1 rounded-full text-xs font-medium ${
                addressCount === 1
                  ? "bg-orange-100 text-orange-800"
                  : "bg-green-100 text-green-800"
              }`}
            >
              {addressCount === 1
                ? "Only One Address"
                : `${addressCount} Addresses`}
            </span>
          ) : (
            <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-medium bg-red-100 text-red-800">
              No Address
            </span>
          )}
        </div>

        <div className="text-xs text-gray-400">
          Created: {new Date(customer.created_at).toLocaleDateString()}
        </div>
      </div>
    </div>
  );
};

export default CustomerCard;
