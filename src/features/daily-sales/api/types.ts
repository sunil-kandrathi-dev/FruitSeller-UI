export type SaleRecord = { id: string; shop: string; fruit: string; boxes: number; price: number; total: number; date: string }
export type SaleCreate = Omit<SaleRecord, 'id'>
export type SaleCreateRequest = {
  shopName: string
  fruitName: string
  boxQuantity: number
  pricePerBox: number
  saleDate: string
}
export type Sale = Omit<SaleRecord, 'id'>
