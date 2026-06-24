// --- Shapes raw da API ---

export interface CategoryApiShape {
  id: string
  name: string
}

// --- Requests ---

export interface CreateCategoryRequest {
  name: string
}

// --- Responses ---

export type GetCategoriesResponse = CategoryApiShape[]
