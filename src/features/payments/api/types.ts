export type PaymentRecord = { id: string; customer: string; date: string; method: 'Cash' | 'UPI'; amount: number }
export type PaymentCreate = Omit<PaymentRecord, 'id'>
export type PaymentCreateRequest = {
  shopName: string
  amount: number
  paymentMethod: 'Cash' | 'UPI'
  paymentDate: string
}
export type Payment = PaymentRecord
export type CustomerBalances = Record<string, number>
