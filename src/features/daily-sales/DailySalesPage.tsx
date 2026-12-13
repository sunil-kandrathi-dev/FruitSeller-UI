
import { useState } from 'react'
import AddSaleForm from './AddSaleForm'
import { salesApi } from './api/salesApi'
import type { SaleCreate } from './api/types'
import { useApiCollection } from '../../data/hooks/useApiCollection'
import ApiStatus from '../../components/ApiStatus'
import { formatNumber } from '../../data/formatNumber'
import { shopsApi } from '../customers/api/shopsApi'
import { fruitsApi } from '../fruit-stock/api/fruitsApi'
import { paymentsApi } from '../payments/api/paymentsApi'
import RecordPaymentForm from '../payments/RecordPaymentForm'

// Step 3: Convert a date to a readable format
const formatDate = (date: unknown) => {
  if (typeof date !== 'string' || date.length < 10) return '—'
  const [year, month, day] = date.slice(0, 10).split('-')
  if (!year || !month || !day) return '—'

  return `${day} ${new Date(
    Number(year),
    Number(month) - 1,
  ).toLocaleString('en-IN', { month: 'short' })} ${year}`
}

// Step 4: Daily Sales page
export default function DailySalesPage() {
  const { records: sales, loading, error, reload, create } = useApiCollection(salesApi)
  const { records: shops, loading: shopsLoading, error: shopsError, reload: reloadShops } = useApiCollection(shopsApi)
  const { records: fruits, loading: fruitsLoading, error: fruitsError, reload: reloadFruits } = useApiCollection(fruitsApi)
  const { records: payments, loading: paymentsLoading, error: paymentsError, reload: reloadPayments, create: createPayment } = useApiCollection(paymentsApi)
  const [isPaymentFormOpen, setIsPaymentFormOpen] = useState(false)
  const customerBalances = shops.reduce<Record<string, number>>((result, shop) => {
    if (shop.balance !== null && shop.balance > 0) result[shop.name] = shop.balance
    return result
  }, {})
  const totalPendingAmount = shops.reduce((sum, shop) => sum + (shop.balance ?? 0), 0)

  // Control whether the Record Sale popup is visible
  const [isFormOpen, setIsFormOpen] = useState(false)

  // Get today's date in the same format used by the sale records
  const today = new Date().toLocaleDateString('en-CA')

  // Find today's sales
  const todaysSales = sales.filter((sale) => typeof sale.date === 'string' && sale.date.slice(0, 10) === today)

  // Calculate today's sales amount
  const salesToday = todaysSales.reduce(
    (sum, sale) => sum + sale.total,
    0,
  )

  // Calculate the number of boxes delivered today
  const boxesDeliveredToday = todaysSales.reduce(
    (sum, sale) => sum + sale.boxes,
    0,
  )

  const handleRecordCustomerPayment = async (payment: { customer: string; amount: number; method: 'Cash' | 'UPI' }) => {
    try {
      await createPayment({ ...payment, date: new Date().toLocaleDateString('en-CA') })
      await Promise.all([reloadShops(), reloadPayments()])
      setIsPaymentFormOpen(false)
    } catch {
      return
    }
  }

  // Add a new sale to the delivery history
  const handleAddSale = async (newSale: SaleCreate) => {
    try {
      await create(newSale)
      await reloadFruits()
    } catch {
      return
    }

    // Close the popup after saving
    setIsFormOpen(false)
  }

  return (
    <div className="space-y-6">
      {/* Step 5: Page heading */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#71806F]">
          FRUIT DISTRIBUTION
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#173D2B]">
          Daily sales
        </h2>
        <p className="mt-2 text-sm text-[#758276]">
          Record the fruit boxes delivered to each shop.
        </p>
      </section>

      <ApiStatus loading={loading || shopsLoading || paymentsLoading} error={error || shopsError || paymentsError} onRetry={() => { void reload(); void reloadShops(); void reloadPayments() }} />

      {/* Step 6: Dynamic summary cards */}
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        <div className="rounded-2xl border border-[#E4E8DD] bg-white p-5">
          <p className="text-sm text-[#758276]">Sales today</p>
          <p className="mt-3 text-3xl font-bold text-[#173D2B]">
            ₹{formatNumber(salesToday)}
          </p>
          <p className="mt-2 text-xs text-[#899388]">
            Total value of today's deliveries
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E8DD] bg-white p-5">
          <p className="text-sm text-[#758276]">Boxes delivered</p>
          <p className="mt-3 text-3xl font-bold text-[#173D2B]">
            {boxesDeliveredToday}
          </p>
          <p className="mt-2 text-xs text-[#899388]">
            Boxes delivered today
          </p>
        </div>
      </section>

      {/* Step 7: Delivery history and Record Sale button */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E8DD] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5 md:p-6">
          <div>
            <h3 className="font-bold text-[#173D2B]">Recent deliveries</h3>
            <p className="mt-1 text-sm text-[#758276]">
              See which shops received fruit and how much they were charged.
            </p>
          </div>

          {/* Open the Record Sale popup */}
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIsPaymentFormOpen(true)}
              disabled={Object.keys(customerBalances).length === 0}
              className="rounded-xl border border-[#173D2B] px-4 py-3 text-sm font-semibold text-[#173D2B] hover:bg-[#E8F0E8] disabled:cursor-not-allowed disabled:opacity-50"
            >
              + Record customer payment
            </button>
            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="rounded-xl bg-[#173D2B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#24563D]"
            >
              + Record sale
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F7F2] text-xs uppercase tracking-wide text-[#758276]">
              <tr>
                <th className="px-5 py-4 font-semibold">Shop name</th>
                <th className="px-5 py-4 font-semibold">Fruit</th>
                <th className="px-5 py-4 font-semibold">Boxes</th>
                <th className="px-5 py-4 font-semibold">Price / box</th>
                <th className="px-5 py-4 font-semibold">Total</th>
                <th className="px-5 py-4 font-semibold">Date</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#EDF0E9]">
              {sales.map((sale) => (
                <tr
                  key={sale.id}
                  className="hover:bg-[#FAFBF7]"
                >
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#27382D]">
                    {sale.shop}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-[#758276]">
                    {sale.fruit}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-[#27382D]">
                    {sale.boxes}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-[#758276]">
                    ₹{formatNumber(sale.price)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#173D2B]">
                    ₹{formatNumber(sale.total)}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-[#758276]">
                    {formatDate(sale.date)}
                  </td>
                </tr>
              ))}

              {/* Show a message if no sales exist */}
              {!loading && !error && sales.length === 0 && (
                <tr>
                  <td
                    colSpan={6}
                    className="px-5 py-8 text-center text-[#758276]"
                  >
                    No deliveries recorded yet.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="border-t border-[#E4E8DD] bg-[#FAFBF7] px-5 py-3 text-xs leading-5 text-[#758276]">
          Sales are saved through the sales API. Available stock is checked before a sale is recorded.
        </p>
      </section>

      <section className="overflow-hidden rounded-2xl border border-[#E4E8DD] bg-white">
        <div className="p-5 md:p-6">
          <h3 className="font-bold text-[#173D2B]">Customer outstanding balances</h3>
          <p className="mt-1 text-sm text-[#758276]">Track how much each shop still owes your distribution business.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F7F2] text-xs uppercase tracking-wide text-[#758276]">
              <tr>
                <th className="px-5 py-4 font-semibold">Shop name</th>
                <th className="px-5 py-4 font-semibold">Owner</th>
                <th className="px-5 py-4 font-semibold">Phone</th>
                <th className="px-5 py-4 text-right font-semibold">Pending amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EDF0E9]">
              {shops.filter((shop) => (shop.balance ?? 0) > 0).map((shop) => (
                <tr key={shop.id}>
                  <td className="px-5 py-4 font-semibold text-[#27382D]">{shop.name}</td>
                  <td className="px-5 py-4 text-[#758276]">{shop.owner || '—'}</td>
                  <td className="px-5 py-4 text-[#758276]">{shop.phone || '—'}</td>
                  <td className="px-5 py-4 text-right font-semibold text-amber-800">₹{formatNumber(shop.balance ?? 0)}</td>
                </tr>
              ))}
              {!shopsLoading && shops.filter((shop) => (shop.balance ?? 0) > 0).length === 0 && (
                <tr><td colSpan={4} className="px-5 py-8 text-center text-[#758276]">No customer balances are pending.</td></tr>
              )}
            </tbody>
          </table>
        </div>
        <p className="border-t border-[#E4E8DD] bg-[#FAFBF7] px-5 py-3 text-xs leading-5 text-[#758276]">
          Customer balances include all recorded sales and payments for each shop. Record partial or full payments using the button above.
        </p>
      </section>

      {/* Step 8: Display the Record Sale popup */}
      {isPaymentFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(event) => { if (event.target === event.currentTarget) setIsPaymentFormOpen(false) }}
        >
          <div role="dialog" aria-modal="true" aria-labelledby="payment-form-title" className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl">
            {(paymentsError || shopsError) && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{paymentsError || shopsError}</p>}
            <RecordPaymentForm balances={customerBalances} onCancel={() => setIsPaymentFormOpen(false)} onSubmit={handleRecordCustomerPayment} />
          </div>
        </div>
      )}
      {isFormOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={(event) => {
            // Close the popup when the backdrop itself is clicked
            if (event.target === event.currentTarget) {
              setIsFormOpen(false)
            }
          }}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="add-sale-form-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <AddSaleForm
              shops={shops}
              fruits={fruits}
              shopsLoading={shopsLoading}
              fruitsLoading={fruitsLoading}
              shopsError={shopsError}
              fruitsError={fruitsError}
              onRetryShops={() => void reloadShops()}
              onRetryFruits={() => void reloadFruits()}
              onCancel={() => setIsFormOpen(false)}
              onSubmit={handleAddSale}
            />
          </div>
        </div>
      )}
    </div>
  )
}
