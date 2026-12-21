import React, { useState } from 'react';
import { Pencil, Plus, Trash2, X } from 'lucide-react';
import { useChronoStore } from '../../lib/hooks/useChronoStore.tsx';
import { categorySchema } from '../../lib/utils/validation.ts';
import type { Category } from '../../types/chrono.ts';
import { ConfirmDialog } from '../ui/ConfirmDialog.tsx';
import { ImagePicker } from '../ui/ImagePicker.tsx';
import { WatchImage } from '../ui/WatchImage.tsx';

export const AdminCategories: React.FC = () => {
  const { categories, products, createCategory, updateCategory, deleteCategory } =
    useChronoStore();

  const [editorOpen, setEditorOpen] = useState(false);
  const [editing, setEditing] = useState<Category | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<Category | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [form, setForm] = useState({
    name: '',
    description: '',
    image: '',
    visible: true,
    sortOrder: 1,
  });

  const openCreate = () => {
    setEditing(null);
    setError(null);
    setForm({
      name: '',
      description: '',
      image: '',
      visible: true,
      sortOrder: categories.length + 1,
    });
    setEditorOpen(true);
  };

  const openEdit = (cat: Category) => {
    setEditing(cat);
    setError(null);
    setForm({
      name: cat.name,
      description: cat.description,
      image: cat.image,
      visible: cat.visible,
      sortOrder: cat.sortOrder,
    });
    setEditorOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const check = categorySchema.safeParse({
      name: form.name,
      description: form.description,
    });
    if (!check.success) {
      setError(check.error.issues[0]?.message ?? 'Invalid category fields');
      return;
    }
    if (editing) {
      updateCategory(editing.id, {
        name: check.data.name,
        description: check.data.description,
        image: form.image,
        visible: form.visible,
        sortOrder: Number(form.sortOrder) || 1,
      });
    } else {
      createCategory({
        name: check.data.name,
        description: check.data.description,
        image: form.image,
        visible: form.visible,
        sortOrder: Number(form.sortOrder) || 1,
      });
    }
    setEditorOpen(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 border-b border-white/[0.08] pb-5 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-3xl font-medium text-[#F5F2EB] sm:text-4xl">
            Categories
          </h1>
          <p className="mt-1 text-xs text-[#A19B90]">
            Organize collections and control which categories appear in public navigation filters.
          </p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex h-10 items-center gap-2 whitespace-nowrap bg-[#C9A84C] px-4 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
        >
          <Plus className="h-4 w-4" />
          Add Category
        </button>
      </div>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {[...categories]
          .sort((a, b) => a.sortOrder - b.sortOrder)
          .map((cat) => {
            const count = products.filter((p) => p.categoryId === cat.id).length;
            return (
              <div
                key={cat.id}
                className="flex flex-col overflow-hidden border border-white/[0.08] bg-[#111114]"
              >
                <div className="aspect-[16/10] overflow-hidden bg-[#0A0A0B]">
                  <WatchImage src={cat.image} alt={cat.name} fallbackLabel={cat.name} />
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <h2 className="font-display text-2xl font-medium text-[#F5F2EB]">
                        {cat.name}
                      </h2>
                      <p className="mt-0.5 font-mono text-[11px] text-[#A19B90]">
                        {count} product{count === 1 ? '' : 's'} · Order {cat.sortOrder}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => updateCategory(cat.id, { visible: !cat.visible })}
                      className={`text-xs font-medium ${
                        cat.visible ? 'text-emerald-400' : 'text-[#A19B90]'
                      }`}
                    >
                      {cat.visible ? 'Visible' : 'Hidden'}
                    </button>
                  </div>
                  <p className="mt-3 flex-1 text-xs leading-relaxed text-[#A19B90]">
                    {cat.description}
                  </p>
                  <div className="mt-4 flex items-center justify-end gap-2 border-t border-white/[0.06] pt-3">
                    <button
                      type="button"
                      onClick={() => openEdit(cat)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#D5CFC2] hover:text-[#C9A84C]"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                      Edit
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(cat)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1.5 text-xs text-[#A19B90] hover:text-red-400"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
      </div>

      {editorOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <form
            onSubmit={handleSave}
            className="w-full max-w-lg border border-white/10 bg-[#111114] p-6 shadow-2xl"
          >
            <div className="flex items-center justify-between border-b border-white/[0.08] pb-4">
              <h2 className="font-display text-2xl font-medium text-[#F5F2EB]">
                {editing ? 'Edit Category' : 'Add Category'}
              </h2>
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="text-[#A19B90] hover:text-[#F5F2EB]"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {error && (
              <div className="mt-4 rounded-md border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs text-red-300">
                {error}
              </div>
            )}

            <div className="mt-5 space-y-4">
              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">Category Name</label>
                <input
                  type="text"
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="h-10 w-full border border-white/15 bg-[#0A0A0B] px-3 text-sm text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                />
              </div>

              <div>
                <label className="mb-1 block text-xs text-[#A19B90]">Description</label>
                <textarea
                  rows={3}
                  required
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full border border-white/15 bg-[#0A0A0B] px-3 py-2 text-sm text-[#F5F2EB] focus:border-[#C9A84C] focus:outline-none"
                />
              </div>

              <ImagePicker
                label="Category Image"
                value={form.image}
                folder="Categories"
                onChange={(url) => setForm({ ...form, image: url })}
              />

              <div className="flex items-center justify-between gap-4">
                <div>
                  <label className="mb-1 block text-xs text-[#A19B90]">Display Order</label>
                  <input
                    type="number"
                    min={1}
                    value={form.sortOrder}
                    onChange={(e) => setForm({ ...form, sortOrder: Number(e.target.value) })}
                    className="h-9 w-24 border border-white/15 bg-[#0A0A0B] px-3 font-mono text-xs text-[#F5F2EB]"
                  />
                </div>
                <label className="inline-flex cursor-pointer items-center gap-2 pt-4 text-xs text-[#D5CFC2]">
                  <input
                    type="checkbox"
                    checked={form.visible}
                    onChange={(e) => setForm({ ...form, visible: e.target.checked })}
                    className="h-4 w-4 accent-[#C9A84C]"
                  />
                  Visible on Storefront
                </label>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-3 border-t border-white/[0.08] pt-4">
              <button
                type="button"
                onClick={() => setEditorOpen(false)}
                className="border border-white/15 px-4 py-2 text-xs text-[#F5F2EB] hover:bg-white/5"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="bg-[#C9A84C] px-5 py-2 text-xs font-semibold text-[#0A0A0B] hover:bg-[#DFC26F]"
              >
                {editing ? 'Save Changes' : 'Create Category'}
              </button>
            </div>
          </form>
        </div>
      )}

      <ConfirmDialog
        open={deleteTarget !== null}
        title="Delete Category"
        description={`Delete "${deleteTarget?.name}"? Products assigned to this category will remain in your catalog.`}
        confirmLabel="Delete Category"
        onCancel={() => setDeleteTarget(null)}
        onConfirm={() => {
          if (deleteTarget) deleteCategory(deleteTarget.id);
          setDeleteTarget(null);
        }}
      />
    </div>
  );
};
