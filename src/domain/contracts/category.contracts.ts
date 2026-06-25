// --- Shapes raw da API ---

export interface CategoryApiShape {
  id: string
  description: string
}

// --- Requests ---

export interface CreateCategoryRequest {
  description: string
}

// --- Responses ---

export type GetCategoriesResponse = CategoryApiShape[]
