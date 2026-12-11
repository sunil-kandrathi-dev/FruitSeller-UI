export type FruitRecord = { id: string; name: string; variety: string; boxes: number }
export type FruitCreate = Omit<FruitRecord, 'id'>
export type FruitCreateRequest = { fruitName: string; variety: string; openingQuantity: number }
export type Fruit = Omit<FruitRecord, 'id'>
