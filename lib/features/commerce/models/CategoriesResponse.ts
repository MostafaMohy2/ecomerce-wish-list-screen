export default interface CategoriesResponse {
  data?: Category[];
}

export interface Category {
  _id?: string;
  name?: string;
  slug?: string;
  image?: string;
  createdAt?: string;
  updatedAt?: string;
}
