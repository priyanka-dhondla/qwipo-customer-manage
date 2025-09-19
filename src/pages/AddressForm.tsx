import React from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useQuery, useQueryClient } from "react-query";
import { Save, ArrowLeft, MapPin, Home, Star } from "lucide-react";
import { addressesApi, AddressCreateData } from "../services/api";

const schema = yup.object({
  address_line1: yup
    .string()
    .required("Address line 1 is required")
    .min(5, "Address must be at least 5 characters"),
  address_line2: yup.string().notRequired(),
  city: yup
    .string()
    .required("City is required")
    .min(2, "City must be at least 2 characters"),
  state: yup
    .string()
    .required("State is required")
    .min(2, "State must be at least 2 characters"),
  pin_code: yup
    .string()
    .required("PIN code is required")
    .matches(/^[0-9]{6}$/, "PIN code must be 6 digits"),
  country: yup
    .string()
    .required("Country is required")
    .min(2, "Country must be at least 2 characters"),
  is_primary: yup.boolean().default(false),
});

const AddressForm: React.FC = () => {
  const navigate = useNavigate();
  const { customerId, id } = useParams();
  const isEditing = Boolean(id);
  const queryClient = useQueryClient();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
  } = useForm<AddressCreateData>({
    resolver: yupResolver(schema),
    defaultValues: {
      customer_id: Number(customerId),
      country: "India",
      is_primary: false,
    },
  });

  // Fetch address data if editing
  const { data: addressResponse, isLoading } = useQuery(
    ["address", id],
    () => addressesApi.getById(Number(id)),
    {
      enabled: isEditing,
      onSuccess: (data) => {
        const address = data.data.data;
        setValue("address_line1", address.address_line1);
        setValue("address_line2", address.address_line2 || "");
        setValue("city", address.city);
        setValue("state", address.state);
        setValue("pin_code", address.pin_code);
        setValue("country", address.country);
        setValue("is_primary", address.is_primary);
      },
    }
  );

  const onSubmit = async (data: AddressCreateData) => {
    try {
      data.customer_id = Number(customerId);

      if (isEditing) {
        await addressesApi.update(Number(id), data);
      } else {
        await addressesApi.create(data);
      }
      await queryClient.invalidateQueries(["customer", Number(customerId)]);

      navigate(`/customers/${customerId}`);
    } catch (error: any) {
      console.error("Error saving address:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to save address";
      alert(errorMessage);
    }
  };

  if (isEditing && isLoading) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <button
          onClick={() => navigate(`/customers/${customerId}`)}
          className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Customer
        </button>

        <h1 className="text-3xl font-bold text-gray-900">
          {isEditing ? "Edit Address" : "Add New Address"}
        </h1>
        <p className="text-gray-600 mt-1">
          {isEditing
            ? "Update address information"
            : "Add a new address for this customer"}
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white shadow-lg rounded-lg p-6"
      >
        <div className="space-y-6">
          {/* Address Line 1 */}
          <div>
            <label
              htmlFor="address_line1"
              className="flex items-center text-sm font-medium text-gray-700 mb-2"
            >
              <Home className="h-4 w-4 mr-2" />
              Address Line 1 *
            </label>
            <input
              type="text"
              id="address_line1"
              {...register("address_line1")}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                errors.address_line1 ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter street address"
            />
            {errors.address_line1 && (
              <p className="mt-1 text-sm text-red-600">
                {errors.address_line1.message}
              </p>
            )}
          </div>

          {/* Address Line 2 */}
          <div>
            <label
              htmlFor="address_line2"
              className="flex items-center text-sm font-medium text-gray-700 mb-2"
            >
              <Home className="h-4 w-4 mr-2" />
              Address Line 2
            </label>
            <input
              type="text"
              id="address_line2"
              {...register("address_line2")}
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200"
              placeholder="Apartment, suite, unit, etc. (optional)"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* City */}
            <div>
              <label
                htmlFor="city"
                className="flex items-center text-sm font-medium text-gray-700 mb-2"
              >
                <MapPin className="h-4 w-4 mr-2" />
                City *
              </label>
              <input
                type="text"
                id="city"
                {...register("city")}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  errors.city ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter city name"
              />
              {errors.city && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.city.message}
                </p>
              )}
            </div>

            {/* State */}
            <div>
              <label
                htmlFor="state"
                className="flex items-center text-sm font-medium text-gray-700 mb-2"
              >
                <MapPin className="h-4 w-4 mr-2" />
                State *
              </label>
              <input
                type="text"
                id="state"
                {...register("state")}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  errors.state ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter state name"
              />
              {errors.state && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.state.message}
                </p>
              )}
            </div>

            {/* PIN Code */}
            <div>
              <label
                htmlFor="pin_code"
                className="flex items-center text-sm font-medium text-gray-700 mb-2"
              >
                <MapPin className="h-4 w-4 mr-2" />
                PIN Code *
              </label>
              <input
                type="text"
                id="pin_code"
                {...register("pin_code")}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  errors.pin_code ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter 6-digit PIN code"
              />
              {errors.pin_code && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.pin_code.message}
                </p>
              )}
            </div>

            {/* Country */}
            <div>
              <label
                htmlFor="country"
                className="flex items-center text-sm font-medium text-gray-700 mb-2"
              >
                <MapPin className="h-4 w-4 mr-2" />
                Country *
              </label>
              <input
                type="text"
                id="country"
                {...register("country")}
                className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                  errors.country ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Enter country name"
              />
              {errors.country && (
                <p className="mt-1 text-sm text-red-600">
                  {errors.country.message}
                </p>
              )}
            </div>
          </div>

          {/* Primary Address */}
          <div className="flex items-center">
            <input
              type="checkbox"
              id="is_primary"
              {...register("is_primary")}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
            />
            <label
              htmlFor="is_primary"
              className="ml-2 flex items-center text-sm font-medium text-gray-700"
            >
              <Star className="h-4 w-4 mr-1 text-yellow-500" />
              Set as Primary Address
            </label>
          </div>
          <p className="text-xs text-gray-500 -mt-2 ml-6">
            Primary address will be used as the default address for this
            customer
          </p>
        </div>

        {/* Form Actions */}
        <div className="mt-8 flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate(`/customers/${customerId}`)}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center px-4 py-2 border border-transparent text-white bg-green-600 rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting
              ? "Saving..."
              : isEditing
              ? "Update Address"
              : "Create Address"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default AddressForm;
