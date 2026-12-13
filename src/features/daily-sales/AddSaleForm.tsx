import { useState } from 'react'
import type { ShopRecord } from '../customers/api/types'
import type { FruitRecord } from '../fruit-stock/api/types'

type AddSaleFormProps = {
  shops: ShopRecord[]
  fruits: FruitRecord[]
  shopsLoading: boolean
  fruitsLoading: boolean
  shopsError: string
  fruitsError: string
  onRetryShops: () => void
  onRetryFruits: () => void
  onCancel: () => void
  onSubmit: (sale: {
    shop: string
    fruit: string
    boxes: number
    price: number
    total: number
    date: string
  }) => void
}

const inputClassName = 'w-full rounded-xl border border-[#D9DFD3] bg-white px-4 py-3 outline-none focus:border-[#173D2B]'

export default function AddSaleForm({
  shops,
  fruits,
  shopsLoading,
  fruitsLoading,
  shopsError,
  fruitsError,
  onRetryShops,
  onRetryFruits,
  onCancel,
  onSubmit,
}: AddSaleFormProps) {
  const [shopId, setShopId] = useState('')
  const [fruitId, setFruitId] = useState('')
  const [boxes, setBoxes] = useState('')
  const [price, setPrice] = useState('')
  const [date, setDate] = useState(new Date().toLocaleDateString('en-CA'))
  const [error, setError] = useState('')

  const selectedFruit = fruits.find((fruit) => fruit.id === fruitId)
  const availableBoxes = selectedFruit?.boxes ?? 0
  const boxCount = Number(boxes)
  const pricePerBox = Number(price)
  const total = Number.isInteger(boxCount) && boxCount > 0 &&
    Number.isFinite(pricePerBox) && pricePerBox > 0
    ? boxCount * pricePerBox
    : 0
  const isLoading = shopsLoading || fruitsLoading
  const hasLookupError = Boolean(shopsError || fruitsError)
  const canSubmit = !isLoading && !hasLookupError && shops.length > 0 && fruits.length > 0

  const handleSubmit = (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    const selectedShop = shops.find((shop) => shop.id === shopId)

    if (!selectedShop) {
      setError('Please select the shop receiving this delivery.')
      return
    }
    if (!selectedFruit) {
      setError('Please select a fruit.')
      return
    }
    if (!Number.isInteger(boxCount) || boxCount <= 0) {
      setError('Enter a whole number of boxes greater than zero.')
      return
    }
    if (boxCount > availableBoxes) {
      setError(`Only ${availableBoxes} boxes of ${selectedFruit.name} are currently available.`)
      return
    }
    if (!Number.isFinite(pricePerBox) || pricePerBox <= 0) {
      setError('Enter a selling price per box greater than zero.')
      return
    }
    if (!date) {
      setError('Please select the sale date.')
      return
    }

    setError('')
    onSubmit({
      shop: selectedShop.name,
      fruit: selectedFruit.name,
      boxes: boxCount,
      price: pricePerBox,
      total,
      date,
    })
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div>
        <h2 id="add-sale-form-title" className="text-xl font-bold text-[#173D2B]">
          Record a shop sale
        </h2>
        <p className="mt-1 text-sm text-[#758276]">
          Record the fruit boxes sold by your distribution shop to a local shop owner.
        </p>
      </div>

      <div>
        <label htmlFor="sale-shop" className="mb-2 block text-sm font-medium text-[#27382D]">
          Customer shop
        </label>
        <select id="sale-shop" value={shopId} onChange={(event) => { setShopId(event.target.value); setError('') }} required disabled={!canSubmit} className={inputClassName}>
          <option value="">{shopsLoading ? 'Loading shops…' : 'Select the shop buying from you'}</option>
          {shops.map((shop) => <option key={shop.id} value={shop.id}>{shop.name}{shop.owner ? ` — ${shop.owner}` : ''}</option>)}
        </select>
        {!shopsLoading && !shopsError && shops.length === 0 && <p className="mt-2 text-xs text-amber-700">No shops found. Add the shop in the Customers page first.</p>}
      </div>

      <div>
        <label htmlFor="sale-fruit" className="mb-2 block text-sm font-medium text-[#27382D]">
          Fruit
        </label>
        <select id="sale-fruit" value={fruitId} onChange={(event) => { setFruitId(event.target.value); setBoxes(''); setError('') }} required disabled={!canSubmit} className={inputClassName}>
          <option value="">{fruitsLoading ? 'Loading fruits…' : 'Select fruit to sell'}</option>
          {fruits.map((fruit) => <option key={fruit.id} value={fruit.id} disabled={fruit.boxes <= 0}>{fruit.name} — {fruit.boxes} boxes available</option>)}
        </select>
        {selectedFruit && (
          <p className="mt-2 text-xs text-[#758276]">
            Available in godown: <span className="font-semibold text-[#173D2B]">{availableBoxes} boxes</span>
          </p>
        )}
        {!fruitsLoading && !fruitsError && fruits.length === 0 && <p className="mt-2 text-xs text-amber-700">No fruits found. Add fruit and opening stock in the Fruit Stock page first.</p>}
      </div>

      <div>
        <label htmlFor="sale-boxes" className="mb-2 block text-sm font-medium text-[#27382D]">
          Boxes sold
        </label>
        <input id="sale-boxes" type="number" onWheel={(event) => event.currentTarget.blur()} min="1" max={availableBoxes || undefined} step="1" value={boxes} onChange={(event) => { setBoxes(event.target.value); setError('') }} placeholder="Enter number of boxes" required disabled={!selectedFruit || availableBoxes <= 0} className={inputClassName} />
        {selectedFruit && <p className="mt-1 text-xs text-[#758276]">You can sell up to {availableBoxes} boxes.</p>}
      </div>

      <div>
        <label htmlFor="sale-price" className="mb-2 block text-sm font-medium text-[#27382D]">
          Selling price per box
        </label>
        <div className="relative">
          <span className="pointer-events-none absolute inset-y-0 left-4 flex items-center text-[#758276]">₹</span>
          <input id="sale-price" type="number" onWheel={(event) => event.currentTarget.blur()} min="0.01" step="0.01" value={price} onChange={(event) => { setPrice(event.target.value); setError('') }} placeholder="Enter price charged to the shop" required className={`currency-input ${inputClassName} py-3 pl-9 pr-4`} />
        </div>
      </div>

      <div className="rounded-xl bg-[#F6F7F2] p-4">
        <p className="text-sm text-[#758276]">Total sale amount</p>
        <p className="mt-1 text-2xl font-bold text-[#173D2B]">₹{total.toLocaleString('en-IN')}</p>
        <p className="mt-1 text-xs text-[#758276]">Boxes sold × selling price per box</p>
      </div>

      <div>
        <label htmlFor="sale-date" className="mb-2 block text-sm font-medium text-[#27382D]">
          Sale date
        </label>
        <input id="sale-date" type="date" value={date} max={new Date().toLocaleDateString('en-CA')} onChange={(event) => { setDate(event.target.value); setError('') }} required className={inputClassName} />
      </div>

      {hasLookupError && (
        <div className="space-y-2 rounded-lg bg-red-50 p-3 text-sm text-red-700">
          {shopsError && <p>Could not load shops: {shopsError}</p>}
          {fruitsError && <p>Could not load fruit stock: {fruitsError}</p>}
          <div className="flex gap-3">
            {shopsError && <button type="button" onClick={onRetryShops} className="font-semibold underline">Retry shops</button>}
            {fruitsError && <button type="button" onClick={onRetryFruits} className="font-semibold underline">Retry fruit stock</button>}
          </div>
        </div>
      )}
      {error && <p role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">{error}</p>}

      <div className="flex justify-end gap-3 border-t border-[#E4E8DD] pt-4">
        <button type="button" onClick={onCancel} className="rounded-xl border border-[#D9DFD3] px-5 py-3 font-semibold text-[#27382D] hover:bg-[#F6F7F2]">Cancel</button>
        <button type="submit" disabled={!canSubmit || !selectedFruit || availableBoxes <= 0} className="rounded-xl bg-[#173D2B] px-5 py-3 font-semibold text-white hover:bg-[#24563D] disabled:cursor-not-allowed disabled:opacity-50">Save sale</button>
      </div>
    </form>
  )
}
