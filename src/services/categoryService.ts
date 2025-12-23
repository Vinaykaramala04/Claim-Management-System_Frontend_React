import { api } from './apiClient';
import { CATEGORY_ENDPOINTS } from '../constants/apiEndpoints';

export interface CategoryResponseDto {
  categoryId: number;
  name: string;
  description: string;
  maxAmount: number;
  requiresApproval: boolean;
  isActive: boolean;
  createdAt: string;
}

export interface CategoryCreateDto {
  name: string;
  description: string;
  maxAmount: number;
  requiresApproval: boolean;
}

export const categoryService = {
  // Get all categories
  getAllCategories: async (): Promise<CategoryResponseDto[]> => {
    return api.get<CategoryResponseDto[]>(CATEGORY_ENDPOINTS.GET_ALL);
  },

  // Get active categories
  getActiveCategories: async (): Promise<CategoryResponseDto[]> => {
    return api.get<CategoryResponseDto[]>(CATEGORY_ENDPOINTS.GET_ACTIVE);
  },

  // Get category by ID
  getCategoryById: async (id: number): Promise<CategoryResponseDto> => {
    return api.get<CategoryResponseDto>(CATEGORY_ENDPOINTS.GET_BY_ID(id));
  },

  // Create category
  createCategory: async (categoryData: CategoryCreateDto): Promise<CategoryResponseDto> => {
    return api.post<CategoryResponseDto>(CATEGORY_ENDPOINTS.CREATE, categoryData);
  },

  // Update category
  updateCategory: async (id: number, categoryData: CategoryCreateDto): Promise<CategoryResponseDto> => {
    return api.put<CategoryResponseDto>(CATEGORY_ENDPOINTS.UPDATE(id), categoryData);
  },
};