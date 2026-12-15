import { baseApi } from './api';

export const adminApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    // ========== DASHBOARD ==========
    getDashboardStats: builder.query({
      query: () => '/admin/dashboard/stats',
      providesTags: ['Admin'],
    }),

    // ========== USERS ==========
    getUsers: builder.query({
      query: ({ search, role, status, verificationStatus, page, limit }) => 
        `/admin/users?${new URLSearchParams({
          search: search || '',
          role: role || '',
          status: status || '',
          verificationStatus: verificationStatus || '',
          page: page || 1,
          limit: limit || 10,
        })}`,
      providesTags: ['Admin'],
    }),
    toggleUserStatus: builder.mutation({
      query: (id) => ({
        url: `/admin/users/${id}/toggle-status`,
        method: 'PUT',
      }),
      invalidatesTags: ['Admin', 'User'],
    }),

    deleteUser: builder.mutation({
      query: (id) => ({ url: `/admin/users/${id}`, method: 'DELETE' }),
      invalidatesTags: ['Admin', 'User'],
    }),

    // ========== PROVIDER VERIFICATION ==========
    getVerificationQueue: builder.query({
      query: () => '/admin/verification-queue',
      providesTags: ['Admin'],
    }),
    verifyProvider: builder.mutation({
      query: ({ id, data }) => ({
        url: `/admin/verify-provider/${id}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['Admin', 'User', 'Provider'],
    }),

    // ========== BOOKINGS ==========
    getAllBookings: builder.query({
      query: (params) => `/admin/bookings?${new URLSearchParams(params)}`,
      providesTags: ['Admin'],
    }),

    // ========== PAYMENTS ==========
    getAllPayments: builder.query({
      query: () => '/admin/payments',
      providesTags: ['Admin'],
    }),
    
    // ✅ ADD THIS - Payment stats
    getPaymentStats: builder.query({
      // ?currency=GBP|NGN — totals are per currency
      query: (currency = 'GBP') => `/payments/admin/stats?currency=${currency}`,
      providesTags: ['Admin'],
    }),
    
    refundPayment: builder.mutation({
      query: ({ paymentId, reason }) => ({
        url: '/payments/refund',
        method: 'POST',
        body: { paymentId, reason },
      }),
      invalidatesTags: ['Admin', 'Payment'],
    }),
    
    // Complete the job on the customer's behalf (the worker is paid in the next payout run)
    payWorker: builder.mutation({
      query: ({ paymentId }) => ({
        url: '/payments/admin/pay-worker',
        method: 'POST',
        body: { paymentId },
      }),
      invalidatesTags: ['Admin', 'Payment'],
    }),

    // ========== REVIEWS ==========
    getAllReviews: builder.query({
      query: () => '/admin/reviews',
      providesTags: ['Admin'],
    }),
    deleteReview: builder.mutation({
      query: (id) => ({
        url: `/admin/reviews/${id}`,
        method: 'DELETE',
      }),
      invalidatesTags: ['Admin', 'Review'],
    }),

    // ========== ANALYTICS ==========
    getRevenueAnalytics: builder.query({
      // arg: 'month' or { period, currency }
      query: (arg) => {
        const { period = 'month', currency = 'GBP' } = typeof arg === 'string' ? { period: arg } : arg || {}
        return `/admin/analytics/revenue?period=${period}&currency=${currency}`
      },
      providesTags: ['Admin'],
    }),
    getBookingAnalytics: builder.query({
      query: () => '/admin/analytics/bookings',
      providesTags: ['Admin'],
    }),

    // ========== ERRAND RUNNERS ==========
    getErrandRunners: builder.query({
      query: () => '/admin/errand-runners',
      providesTags: ['Admin'],
    }),
    toggleErrandRunnerStatus: builder.mutation({
      query: (id) => ({
        url: `/admin/errand-runners/${id}/toggle-status`,
        method: 'PUT',
      }),
      invalidatesTags: ['Admin', 'ErrandRunner'],
    }),

    // ========== SERVICE PROVIDERS ==========
    getAdminServiceProviders: builder.query({
      query: () => '/admin/service-providers',
      providesTags: ['Admin'],
    }),
    updateUser: builder.mutation({
      query: ({ userId, data }) => ({
        url: `/admin/users/${userId}`,
        method: 'PUT',
        body: data,
      }),
      invalidatesTags: ['User'],
    }),
  }),
  overrideExisting: false,
});

export const {
  // Dashboard
  useGetDashboardStatsQuery,
  
  // Users
  useGetUsersQuery,
  useToggleUserStatusMutation,
  useDeleteUserMutation,
  
  // Verification
  useGetVerificationQueueQuery,
  useVerifyProviderMutation,
  
  // Bookings
  useGetAllBookingsQuery,
  
  // Payments
  useGetAllPaymentsQuery,
  useGetPaymentStatsQuery, // ✅ ADD THIS
  useRefundPaymentMutation,
  usePayWorkerMutation,
  
  // Reviews
  useGetAllReviewsQuery,
  useDeleteReviewMutation,
  
  // Analytics
  useGetRevenueAnalyticsQuery,
  useGetBookingAnalyticsQuery,
  
  // Errand Runners
  useGetErrandRunnersQuery,
  useToggleErrandRunnerStatusMutation,
  
  // Service Providers
  useGetAdminServiceProvidersQuery,
  useUpdateUserMutation
} = adminApi;