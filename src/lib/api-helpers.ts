export function formatDbProduct(p: any) {
  let parsedSizes: string[] = ["Standard"];
  let parsedColors: string[] = ["Natural"];

  try {
    if (typeof p.sizes === "string") parsedSizes = JSON.parse(p.sizes);
    else if (Array.isArray(p.sizes)) parsedSizes = p.sizes;
  } catch {
    parsedSizes = ["Standard"];
  }

  try {
    if (typeof p.colors === "string") parsedColors = JSON.parse(p.colors);
    else if (Array.isArray(p.colors)) parsedColors = p.colors;
  } catch {
    parsedColors = ["Natural"];
  }

  const imageUrls =
    Array.isArray(p.images) && p.images.length > 0
      ? p.images.map((img: any) => (typeof img === "string" ? img : img.url))
      : ["https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&q=80"];

  return {
    id: p.id,
    name: p.name,
    slug: p.slug,
    category: p.category?.slug ?? "",
    categoryName: p.category?.name ?? "",
    categoryId: p.categoryId ?? "",
    collection: p.collection?.slug ?? "",
    collectionName: p.collection?.name ?? "",
    collectionId: p.collectionId ?? "",
    price: Number(p.price),
    salePrice: p.salePrice !== null && p.salePrice !== undefined ? Number(p.salePrice) : null,
    images: imageUrls,
    description: p.description,
    isNew: Boolean(p.isNew),
    isBestseller: Boolean(p.isBestseller),
    stock: p.stock !== undefined ? Number(p.stock) : 50,
    sizes: parsedSizes,
    colors: parsedColors,
    createdAt: p.createdAt ? new Date(p.createdAt).toISOString() : new Date().toISOString(),
  };
}
