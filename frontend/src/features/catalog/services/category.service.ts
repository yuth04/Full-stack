import api from "@/api/client";
import { ApiResponse, Category } from "../types/catelog.types";

export const categoryService = {
  async list(): Promise<Category[]> {
    const { data } =
      await api.get<ApiResponse<Category[]>>("/public/categories");
    return data.data; 
  },
};
