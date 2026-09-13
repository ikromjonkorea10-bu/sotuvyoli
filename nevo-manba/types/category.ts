export type Subcategory = {
  slug: string;
  name: string;
};

export type Category = {
  slug: string;
  name: string;
  hint: string;
  icon: string;
  children: Subcategory[];
};
