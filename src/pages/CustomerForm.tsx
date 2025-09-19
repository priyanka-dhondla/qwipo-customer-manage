import React, { useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import * as yup from "yup";
import { useQuery, useQueryClient } from "react-query";
import { Save, ArrowLeft, User, Phone, Mail } from "lucide-react";
import { customersApi, CustomerCreateData } from "../services/api";

const schema = yup.object({
  first_name: yup
    .string()
    .required("First name is required")
    .min(2, "First name must be at least 2 characters"),
  last_name: yup
    .string()
    .required("Last name is required")
    .min(2, "Last name must be at least 2 characters"),
  email: yup.string().email("Invalid email format").notRequired(),
  phone: yup
    .string()
    .required("Phone number is required")
    .matches(/^[0-9]{10}$/, "Phone number must be 10 digits"),
});

const CustomerForm: React.FC = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditing = Boolean(id);
  const queryClient = useQueryClient(); // 👈 get query client

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
    setValue,
    reset,
  } = useForm<CustomerCreateData>({
    resolver: yupResolver(schema),
  });

  // Fetch customer data if editing
  const { data: customerResponse, isLoading } = useQuery(
    ["customer", id],
    () => customersApi.getById(Number(id)),
    {
      enabled: isEditing,
    }
  );

  // 👇 add this effect
  useEffect(() => {
    if (customerResponse?.data?.data) {
      const customer = customerResponse.data.data;
      reset({
        first_name: customer.first_name,
        last_name: customer.last_name,
        email: customer.email || "",
        phone: customer.phone,
      });
    }
  }, [customerResponse, reset]);

  const onSubmit = async (data: CustomerCreateData) => {
    try {
      if (isEditing) {
        await customersApi.update(Number(id), data);
      } else {
        await customersApi.create(data);
      }

      // invalidate both list and single customer cache
      queryClient.invalidateQueries("customers");
      if (isEditing) {
        queryClient.invalidateQueries(["customer", id]);
      }

      navigate("/customers");
    } catch (error: any) {
      console.error("Error saving customer:", error);
      const errorMessage =
        error.response?.data?.message || "Failed to save customer";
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
          onClick={() => navigate("/customers")}
          className="inline-flex items-center text-blue-600 hover:text-blue-800 mb-4"
        >
          <ArrowLeft className="h-4 w-4 mr-2" />
          Back to Customers
        </button>

        <h1 className="text-3xl font-bold text-gray-900">
          {isEditing ? "Edit Customer" : "Add New Customer"}
        </h1>
        <p className="text-gray-600 mt-1">
          {isEditing
            ? "Update customer information"
            : "Create a new customer profile"}
        </p>
      </div>

      {/* Form */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="bg-white shadow-lg rounded-lg p-6"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* First Name */}
          <div>
            <label
              htmlFor="first_name"
              className="flex items-center text-sm font-medium text-gray-700 mb-2"
            >
              <User className="h-4 w-4 mr-2" />
              First Name *
            </label>
            <input
              type="text"
              id="first_name"
              {...register("first_name")}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                errors.first_name ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter first name"
            />
            {errors.first_name && (
              <p className="mt-1 text-sm text-red-600">
                {errors.first_name.message}
              </p>
            )}
          </div>

          {/* Last Name */}
          <div>
            <label
              htmlFor="last_name"
              className="flex items-center text-sm font-medium text-gray-700 mb-2"
            >
              <User className="h-4 w-4 mr-2" />
              Last Name *
            </label>
            <input
              type="text"
              id="last_name"
              {...register("last_name")}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                errors.last_name ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter last name"
            />
            {errors.last_name && (
              <p className="mt-1 text-sm text-red-600">
                {errors.last_name.message}
              </p>
            )}
          </div>

          {/* Email */}
          <div>
            <label
              htmlFor="email"
              className="flex items-center text-sm font-medium text-gray-700 mb-2"
            >
              <Mail className="h-4 w-4 mr-2" />
              Email Address
            </label>
            <input
              type="email"
              id="email"
              {...register("email")}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                errors.email ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter email address"
            />
            {errors.email && (
              <p className="mt-1 text-sm text-red-600">
                {errors.email.message}
              </p>
            )}
          </div>

          {/* Phone */}
          <div>
            <label
              htmlFor="phone"
              className="flex items-center text-sm font-medium text-gray-700 mb-2"
            >
              <Phone className="h-4 w-4 mr-2" />
              Phone Number *
            </label>
            <input
              type="tel"
              id="phone"
              {...register("phone")}
              className={`w-full px-3 py-2 border rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-colors duration-200 ${
                errors.phone ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter 10-digit phone number"
            />
            {errors.phone && (
              <p className="mt-1 text-sm text-red-600">
                {errors.phone.message}
              </p>
            )}
          </div>
        </div>

        {/* Form Actions */}
        <div className="mt-8 flex justify-end space-x-3">
          <button
            type="button"
            onClick={() => navigate("/customers")}
            className="px-4 py-2 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors duration-200"
          >
            Cancel
          </button>

          <button
            type="submit"
            disabled={isSubmitting}
            className="inline-flex items-center px-4 py-2 border border-transparent text-white bg-blue-600 rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors duration-200"
          >
            <Save className="h-4 w-4 mr-2" />
            {isSubmitting
              ? "Saving..."
              : isEditing
              ? "Update Customer"
              : "Create Customer"}
          </button>
        </div>
      </form>
    </div>
  );
};

export default CustomerForm;
