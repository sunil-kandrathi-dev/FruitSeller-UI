
import { useState } from 'react'
import AddFruitForm from './AddFruitForm'
import { fruitsApi } from './api/fruitsApi'
import { useApiCollection } from '../../data/hooks/useApiCollection'
import ApiStatus from '../../components/ApiStatus'

// Step 3: Fruit Stock page
export default function FruitStockPage() {
  const { records: fruits, loading, error, reload, create } = useApiCollection(fruitsApi)

  // Store the text entered in the search box
  const [searchTerm, setSearchTerm] = useState('')
  const [stockFilter, setStockFilter] = useState<'all' | 'available' | 'low' | 'out'>('all')
  const LOW_STOCK_LIMIT = 10
  const getStockStatus = (boxes: number) => boxes <= 0 ? 'out' as const : boxes <= LOW_STOCK_LIMIT ? 'low' as const : 'available' as const

  // Control whether the Add Fruit popup is visible
  const [isFormOpen, setIsFormOpen] = useState(false)

  // Filter fruits by name or variety
  const filteredFruits = fruits.filter((fruit) => {
    const search = searchTerm.trim().toLowerCase()

    const matchesSearch = fruit.name.toLowerCase().includes(search) || fruit.variety.toLowerCase().includes(search)
    const matchesStatus = stockFilter === 'all' || getStockStatus(fruit.boxes) === stockFilter
    return matchesSearch && matchesStatus
  })

  // Calculate the summary values from the current fruit records
  const totalFruitTypes = fruits.length
  const totalBoxes = fruits.reduce((sum, fruit) => sum + fruit.boxes, 0)
  const lowStockCount = fruits.filter((fruit) => getStockStatus(fruit.boxes) === 'low').length
  const outOfStockCount = fruits.filter((fruit) => getStockStatus(fruit.boxes) === 'out').length

  // Add a new fruit to the stock list
  const handleAddFruit = async (newFruit: { name: string; variety: string; boxes: number }) => {
    // Prevent duplicate fruit names, ignoring letter case
    const alreadyExists = fruits.some(
      (fruit) => fruit.name.toLowerCase() === newFruit.name.toLowerCase(),
    )

    if (alreadyExists) {
      window.alert(
        'This fruit name already exists. Add its quantity through a stock update instead.',
      )
      return
    }

    // Add the new fruit to the top of the list
    try {
      await create(newFruit)
    } catch {
      return
    }

    // Close the popup after a successful save
    setIsFormOpen(false)
  }

  return (
    <div className="space-y-6">
      {/* Step 4: Page heading */}
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-[#71806F]">
          YOUR FRUIT BUSINESS
        </p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#173D2B]">
          Fruit stock
        </h2>
        <p className="mt-2 text-sm text-[#758276]">
          See how many boxes of fruit you have left.
        </p>
      </section>

      <ApiStatus loading={loading} error={error} onRetry={() => void reload()} />

      {/* Step 5: Dynamic summary cards */}
      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-2xl border border-[#E4E8DD] bg-white p-5">
          <p className="text-sm text-[#758276]">Different fruits</p>
          <p className="mt-3 text-3xl font-bold text-[#173D2B]">
            {totalFruitTypes}
          </p>
          <p className="mt-2 text-xs text-[#899388]">
            Fruit types currently listed
          </p>
        </div>

        <div className="rounded-2xl border border-[#E4E8DD] bg-white p-5">
          <p className="text-sm text-[#758276]">Total boxes available</p>
          <p className="mt-3 text-3xl font-bold text-[#173D2B]">
            {totalBoxes}
          </p>
          <p className="mt-2 text-xs text-[#899388]">
            Across all fruit types
          </p>
        </div>
        <div className="rounded-2xl border border-[#E4E8DD] bg-white p-5">
          <p className="text-sm text-[#758276]">Low stock</p><p className="mt-3 text-3xl font-bold text-amber-700">{lowStockCount}</p><p className="mt-2 text-xs text-[#899388]">10 boxes or fewer</p>
        </div>
        <div className="rounded-2xl border border-[#E4E8DD] bg-white p-5">
          <p className="text-sm text-[#758276]">Out of stock</p><p className="mt-3 text-3xl font-bold text-red-700">{outOfStockCount}</p><p className="mt-2 text-xs text-[#899388]">No boxes available</p>
        </div>
      </section>

      {/* Step 6: Search, Add Fruit button, and stock table */}
      <section className="overflow-hidden rounded-2xl border border-[#E4E8DD] bg-white">
        <div className="flex flex-wrap items-center justify-between gap-3 p-5">
          <div>
            <h3 className="font-bold text-[#173D2B]">Fruit available now</h3>
            <p className="mt-1 text-sm text-[#758276]">
              Check the remaining boxes before taking an order.
            </p>
          </div>

          <div className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            {/* Search fruits by name or variety */}
            <input
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Find a fruit..."
              aria-label="Find a fruit by name or variety"
              className="w-full rounded-xl border border-[#E4E8DD] px-4 py-3 text-sm outline-none focus:border-[#28563A] sm:w-64"
            />

            <select value={stockFilter} onChange={(event) => setStockFilter(event.target.value as typeof stockFilter)} aria-label="Filter stock availability" className="rounded-xl border border-[#E4E8DD] bg-white px-4 py-3 text-sm outline-none focus:border-[#28563A]">
              <option value="all">All stock</option><option value="available">Available</option><option value="low">Low stock</option><option value="out">Out of stock</option>
            </select>

            {/* Open the Add Fruit popup */}
            <button
              type="button"
              onClick={() => setIsFormOpen(true)}
              className="whitespace-nowrap rounded-xl bg-[#173D2B] px-4 py-3 text-sm font-semibold text-white hover:bg-[#24563D]"
            >
              + Add Fruit
            </button>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-[#F6F7F2] text-xs uppercase tracking-wide text-[#758276]">
              <tr>
                <th className="px-5 py-4 font-semibold">Fruit name</th>
                <th className="px-5 py-4 font-semibold">Type</th>
                <th className="px-5 py-4 font-semibold">Boxes left</th>
                <th className="px-5 py-4 font-semibold">Status</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-[#EDF0E9]">
              {filteredFruits.map((fruit) => (
                <tr key={fruit.id} className="hover:bg-[#FAFBF7]">
                  <td className="whitespace-nowrap px-5 py-4 font-semibold text-[#27382D]">
                    {fruit.name}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 text-[#758276]">
                    {fruit.variety}
                  </td>
                  <td className="whitespace-nowrap px-5 py-4 font-bold text-[#173D2B]">
                    {fruit.boxes} boxes
                  </td>
                  <td className="whitespace-nowrap px-5 py-4">
                    <span
                      className={`rounded-full px-3 py-1.5 text-xs font-semibold ${
                        getStockStatus(fruit.boxes) === 'out'
                          ? 'bg-red-100 text-red-800'
                          : getStockStatus(fruit.boxes) === 'low'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                      }`}
                    >
                      {getStockStatus(fruit.boxes) === 'out' ? 'Out of stock' : getStockStatus(fruit.boxes) === 'low' ? 'Low stock' : 'Available'}
                    </span>
                  </td>
                </tr>
              ))}

              {/* Show a message when no fruits match the search */}
              {!loading && !error && filteredFruits.length === 0 && (
                <tr>
                  <td
                    colSpan={4}
                    className="px-5 py-8 text-center text-[#758276]"
                  >
                    No fruits match your search or selected stock filter.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        <p className="border-t border-[#E4E8DD] bg-[#FAFBF7] px-5 py-3 text-xs leading-5 text-[#758276]">
          Stock is shown in boxes only. Purchases add boxes and sales reduce boxes automatically. Low stock means 10 boxes or fewer.
        </p>
      </section>

      {/* Step 7: Display the Add Fruit popup */}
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
            aria-labelledby="add-fruit-form-title"
            className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6 shadow-xl"
          >
            {error && <p role="alert" className="mb-4 rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}
            <AddFruitForm
              onCancel={() => setIsFormOpen(false)}
              onSubmit={handleAddFruit}
            />
          </div>
        </div>
      )}
    </div>
  )
}
