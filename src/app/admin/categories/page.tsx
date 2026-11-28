"use client";

import { useEffect, useState } from "react";

export default function AdminCategoriesPage() {
  const [categories, setCategories] = useState<any[]>([]);
  const [name, setName] = useState("");
  const [slug, setSlug] = useState("");
  const [image, setImage] = useState("");
  const [description, setDescription] = useState("");
  const [loading, setLoading] = useState(true);

  const loadCategories = async () => {
    try {
      const res = await fetch("/api/admin/categories");
      if (res.ok) setCategories(await res.json());
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const res = await fetch("/api/admin/categories", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, slug, image, description }),
      });
      if (res.ok) {
        setName("");
        setSlug("");
        setImage("");
        setDescription("");
        loadCategories();
      }
    } catch {
      alert("Error adding category");
    }
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete category?")) return;
    try {
      const res = await fetch(`/api/admin/categories?id=${id}`, { method: "DELETE" });
      if (res.ok) loadCategories();
      else {
        const d = await res.json();
        alert(d.error || "Cannot delete category");
      }
    } catch {
      alert("Delete failed");
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <span className="text-xs uppercase tracking-widest text-terracotta font-semibold">Organize</span>
        <h1 className="font-heading text-3xl font-semibold text-charcoal mt-1">Categories Management</h1>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Create form */}
        <div className="bg-white rounded-2xl p-6 border border-cream-dark h-fit shadow-sm">
          <h2 className="font-heading text-xl font-semibold text-charcoal mb-4">Add New Category</h2>
          <form onSubmit={handleCreate} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">Category Name</label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
                }}
                className="w-full bg-cream/40 border border-cream-dark rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-terracotta"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">Slug</label>
              <input
                type="text"
                required
                value={slug}
                onChange={(e) => setSlug(e.target.value)}
                className="w-full bg-cream/40 border border-cream-dark rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-terracotta"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">Banner Image URL</label>
              <input
                type="text"
                required
                value={image}
                onChange={(e) => setImage(e.target.value)}
                className="w-full bg-cream/40 border border-cream-dark rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-terracotta"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-charcoal mb-1">Description</label>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full bg-cream/40 border border-cream-dark rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-terracotta"
              />
            </div>
            <button
              type="submit"
              className="w-full bg-terracotta hover:bg-terracotta-dark text-white py-2.5 rounded-full text-xs font-medium transition-colors"
            >
              Create Category
            </button>
          </form>
        </div>

        {/* List */}
        <div className="lg:col-span-2 bg-white rounded-2xl border border-cream-dark p-6 shadow-sm">
          <h2 className="font-heading text-xl font-semibold text-charcoal mb-4">Existing Categories</h2>
          <div className="divide-y divide-cream-dark">
            {categories.map((c) => (
              <div key={c.id} className="py-4 flex items-center justify-between gap-4">
                <div>
                  <h3 className="font-medium text-charcoal">{c.name}</h3>
                  <p className="text-xs text-charcoal-light font-mono">{c.slug}</p>
                  <p className="text-xs text-charcoal-light/80 mt-1">{c._count?.products || 0} Products linked</p>
                </div>
                <button
                  onClick={() => handleDelete(c.id)}
                  className="text-xs text-red-600 hover:underline"
                >
                  Delete
                </button>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
