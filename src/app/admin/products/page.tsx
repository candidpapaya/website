"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { formatPrice } from "@/lib/utils";

export default function AdminProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [categories, setCategories] = useState<any[]>([]);
  const [collections, setCollections] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Form State
  const [formData, setFormData] = useState({
    id: 0,
    name: "",
    slug: "",
    description: "",
    price: 0,
    salePrice: "" as any,
    stock: 50,
    categoryId: "",
    collectionId: "",
    isNew: false,
    isBestseller: false,
    imageUrls: "",
  });

  const loadData = async () => {
    setLoading(true);
    try {
      const [prodRes, catRes, colRes] = await Promise.all([
        fetch(`/api/admin/products?search=${encodeURIComponent(search)}`),
        fetch("/api/admin/categories"),
        fetch("/api/admin/collections"),
      ]);
      if (prodRes.ok) setProducts(await prodRes.json());
      if (catRes.ok) setCategories(await catRes.json());
      if (colRes.ok) setCollections(await colRes.json());
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [search]);

  const handleOpenAdd = () => {
    setEditingProduct(null);
    setFormData({
      id: 0,
      name: "",
      slug: "",
      description: "",
      price: 1999,
      salePrice: "",
      stock: 35,
      categoryId: categories[0]?.id || "",
      collectionId: collections[0]?.id || "",
      isNew: true,
      isBestseller: false,
      imageUrls: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?w=800&q=80",
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (p: any) => {
    setEditingProduct(p);
    const urls = p.images?.map((i: any) => i.url).join("\n") || "";
    setFormData({
      id: p.id,
      name: p.name,
      slug: p.slug,
      description: p.description,
      price: p.price,
      salePrice: p.salePrice || "",
      stock: p.stock,
      categoryId: p.categoryId,
      collectionId: p.collectionId,
      isNew: p.isNew,
      isBestseller: p.isBestseller,
      imageUrls: urls,
    });
    setIsModalOpen(true);
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Are you sure you want to delete this product?")) return;
    try {
      const res = await fetch(`/api/admin/products/${id}`, { method: "DELETE" });
      if (res.ok) {
        setProducts(products.filter((p) => p.id !== id));
      }
    } catch (err) {
      alert("Error deleting product");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const payload = {
      ...formData,
      imageUrls: formData.imageUrls.split("\n").map((u) => u.trim()).filter(Boolean),
    };

    try {
      if (editingProduct) {
        const res = await fetch(`/api/admin/products/${editingProduct.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          setIsModalOpen(false);
          loadData();
        }
      } else {
        const res = await fetch("/api/admin/products", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (res.ok) {
          setIsModalOpen(false);
          loadData();
        }
      }
    } catch (err) {
      alert("Error saving product");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div>
          <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Catalogue</span>
          <h1 className="font-heading text-3xl font-semibold text-charcoal mt-1">Products Management</h1>
        </div>
        <button
          onClick={handleOpenAdd}
          className="bg-terracotta hover:bg-terracotta-dark text-white px-5 py-2.5 rounded-full text-sm font-medium transition-colors shadow-sm"
        >
          + Add New Product
        </button>
      </div>

      <div className="flex items-center gap-4">
        <input
          type="text"
          placeholder="Search products by name or slug..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full sm:w-80 bg-white border border-cream-dark rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-terracotta"
        />
        <span className="text-xs text-charcoal-light">{products.length} products found</span>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-cream-dark overflow-hidden shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm text-charcoal">
            <thead className="bg-cream-dark/50 text-xs uppercase tracking-wider text-charcoal-light">
              <tr>
                <th className="p-3">Image</th>
                <th className="p-3">Product Name</th>
                <th className="p-3">Category</th>
                <th className="p-3">Collection</th>
                <th className="p-3">Price</th>
                <th className="p-3">Stock</th>
                <th className="p-3">Tags</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-cream-dark">
              {products.map((p) => (
                <tr key={p.id} className="hover:bg-cream/40 transition-colors">
                  <td className="p-3">
                    <div className="relative w-12 h-12 rounded-lg overflow-hidden bg-cream-dark flex-shrink-0">
                      {p.images?.[0] && (
                        <Image src={p.images[0].url} alt={p.name} fill className="object-cover" sizes="48px" />
                      )}
                    </div>
                  </td>
                  <td className="p-3 font-medium">
                    <p className="truncate max-w-xs">{p.name}</p>
                    <p className="text-xs text-charcoal-light font-mono">{p.slug}</p>
                  </td>
                  <td className="p-3 text-xs">{p.category?.name}</td>
                  <td className="p-3 text-xs">{p.collection?.name}</td>
                  <td className="p-3 font-medium">
                    {formatPrice(p.salePrice ?? p.price)}
                    {p.salePrice && <span className="text-xs text-charcoal-light/60 line-through ml-1">{formatPrice(p.price)}</span>}
                  </td>
                  <td className="p-3">
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${p.stock <= 10 ? "bg-red-100 text-red-700" : "bg-cream-dark text-charcoal"}`}>
                      {p.stock}
                    </span>
                  </td>
                  <td className="p-3">
                    <div className="flex gap-1">
                      {p.isNew && <span className="px-2 py-0.5 rounded bg-charcoal text-cream text-[10px]">New</span>}
                      {p.isBestseller && <span className="px-2 py-0.5 rounded bg-gold/20 text-warm-brown text-[10px]">Star</span>}
                    </div>
                  </td>
                  <td className="p-3 text-right">
                    <button
                      onClick={() => handleOpenEdit(p)}
                      className="text-xs font-medium text-terracotta hover:underline mr-3"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-xs font-medium text-red-600 hover:underline"
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add / Edit Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl p-6 sm:p-8 max-w-2xl w-full max-h-[90vh] overflow-y-auto border border-cream-dark shadow-2xl">
            <h2 className="font-heading text-2xl font-semibold mb-6">
              {editingProduct ? "Edit Product" : "Add New Handcrafted Product"}
            </h2>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">Product Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      name: e.target.value,
                      slug: editingProduct ? formData.slug : e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
                    })
                  }
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">Slug</label>
                  <input
                    type="text"
                    required
                    value={formData.slug}
                    onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-terracotta"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">Stock Units</label>
                  <input
                    type="number"
                    required
                    value={formData.stock}
                    onChange={(e) => setFormData({ ...formData, stock: Number(e.target.value) })}
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-terracotta"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">Regular Price (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.price}
                    onChange={(e) => setFormData({ ...formData, price: Number(e.target.value) })}
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-terracotta"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">Sale Price (Optional ₹)</label>
                  <input
                    type="number"
                    value={formData.salePrice}
                    onChange={(e) => setFormData({ ...formData, salePrice: e.target.value })}
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-terracotta"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">Category</label>
                  <select
                    value={formData.categoryId}
                    onChange={(e) => setFormData({ ...formData, categoryId: e.target.value })}
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-terracotta"
                  >
                    {categories.map((c) => (
                      <option key={c.id} value={c.id}>{c.name}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium text-charcoal mb-1">Collection</label>
                  <select
                    value={formData.collectionId}
                    onChange={(e) => setFormData({ ...formData, collectionId: e.target.value })}
                    className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-terracotta"
                  >
                    {collections.map((col) => (
                      <option key={col.id} value={col.id}>{col.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">Description</label>
                <textarea
                  rows={3}
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2 text-sm focus:outline-none focus:border-terracotta"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-charcoal mb-1">
                  Image URLs (One absolute URL per line)
                </label>
                <textarea
                  rows={3}
                  value={formData.imageUrls}
                  onChange={(e) => setFormData({ ...formData, imageUrls: e.target.value })}
                  placeholder="https://images.unsplash.com/photo-..."
                  className="w-full bg-cream/40 border border-cream-dark rounded-xl px-4 py-2 text-sm font-mono text-xs focus:outline-none focus:border-terracotta"
                />
              </div>

              <div className="flex gap-6 pt-2">
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={formData.isNew}
                    onChange={(e) => setFormData({ ...formData, isNew: e.target.checked })}
                    className="accent-terracotta"
                  />
                  <span>Mark as New Arrival</span>
                </label>
                <label className="flex items-center gap-2 cursor-pointer text-sm">
                  <input
                    type="checkbox"
                    checked={formData.isBestseller}
                    onChange={(e) => setFormData({ ...formData, isBestseller: e.target.checked })}
                    className="accent-terracotta"
                  />
                  <span>Mark as Bestseller</span>
                </label>
              </div>

              <div className="flex justify-end gap-3 pt-6 border-t border-cream-dark">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 rounded-full border border-cream-dark text-xs font-medium hover:bg-cream"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="bg-terracotta hover:bg-terracotta-dark text-white px-6 py-2.5 rounded-full text-xs font-medium transition-colors"
                >
                  Save Product
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
