export interface LaptopSpecification {
  id: number;
  productName: string;
  brand: string;
  processor: string;
  generation: string;
  ram: string;
  storage: string;
  gpu: string;
  displaySize: string;
  resolution: string;
  refreshRate: string;
  battery: string;
  operatingSystem: string;
  status: "Complete" | "Incomplete";
  // image: string;
}

export interface LaptopSpecificationFormValues {
  productId: number;
  processor: string;
  generation: string;
  ram: string;
  storage: string;
  gpu: string;
  displaySize: string;
  resolution: string;
  refreshRate: string;
  battery: string;
  operatingSystem: string;
}

export interface FetchLaptopSpecificationsParams {
  page?: number;
  limit?: number;
  search?: string;
}
