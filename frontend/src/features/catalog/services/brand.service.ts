import api from "@/api/client";
import { ApiResponse, Brand } from "../types/catelog.types";

export const brandService = {
  async list(): Promise<Brand[]> {
    const { data } = await api.get<ApiResponse<Brand[]>>("/public/brands");
    return data.data; 
  },
};