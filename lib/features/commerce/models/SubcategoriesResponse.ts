export default interface SubcategoriesResponse {
  results?: number;
  data?: SubcategoryItem[];
}

export interface SubcategoryItem {
  _id?: string;
  name?: string;
  slug?: string;
  category?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}
