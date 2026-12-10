import { baseApi } from './api'

// Runners and providers are paid to their bank after each completed job.
export const payoutApi = baseApi.injectEndpoints({
  endpoints: (builder) => ({
    getEarnings: builder.query({
      query: () => '/payouts/summary',
      providesTags: ['Payout'],
    }),
    getMyPayouts: builder.query({
      query: () => '/payouts',
      providesTags: ['Payout'],
    }),
    retryPayout: builder.mutation({
      query: (id) => ({ url: `/payouts/${id}/retry`, method: 'POST' }),
      invalidatesTags: ['Payout'],
    }),
    // Admin
    getAdminPayouts: builder.query({
      // optional filters: { status, country }
      query: (params = {}) => {
        const q = new URLSearchParams(Object.entries(params).filter(([, v]) => v))
        return `/payouts/admin/all${q.toString() ? `?${q}` : ''}`
      },
      providesTags: ['Payout'],
    }),
    processPayout: builder.mutation({
      // action: 'send' | 'mark_paid' | 'cancel'
      query: ({ id, action, note }) => ({ url: `/payouts/${id}/process`, method: 'PUT', body: { action, note } }),
      invalidatesTags: ['Payout'],
    }),
  }),
  overrideExisting: true,
})

export const {
  useGetEarningsQuery,
  useGetMyPayoutsQuery,
  useRetryPayoutMutation,
  useGetAdminPayoutsQuery,
  useProcessPayoutMutation,
} = payoutApi
