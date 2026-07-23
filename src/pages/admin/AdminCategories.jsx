import { useCallback, useEffect, useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Textarea from '../../components/ui/Textarea.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../contexts/toast.jsx';
import * as categoriesApi from '../../api/categories.api.js';

const EMPTY_FORM = { name: '', description: '', icon: '', order: 0 };

export default function AdminCategories() {
  const [categories, setCategories] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    categoriesApi
      .listCategories()
      .then((res) => setCategories(res.data || []))
      .catch(() => setCategories([]));
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  const openCreate = () => {
    setEditingCategory(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (category) => {
    setEditingCategory(category);
    setForm({ name: category.name, description: category.description || '', icon: category.icon || '', order: category.order || 0 });
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      if (editingCategory) {
        await categoriesApi.updateCategory(editingCategory._id, form);
        toast.success('Category updated');
      } else {
        await categoriesApi.createCategory(form);
        toast.success('Category created');
      }
      setModalOpen(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const category = pendingDelete;
    setPendingDelete(null);
    try {
      await categoriesApi.deleteCategory(category._id);
      toast.success(`Deleted ${category.name}`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete category');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Manage Categories</h1>
          <p className="mt-2 text-sm text-slate-400">Organize the directory into investigative disciplines.</p>
        </div>
        <Button onClick={openCreate}>+ Add Category</Button>
      </div>

      <div className="mt-6 space-y-3">
        {categories === null ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)
        ) : (
          categories.map((category) => (
            <Card key={category._id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div className="flex items-center gap-3">
                <span className="text-2xl">{category.icon}</span>
                <div>
                  <p className="font-semibold text-white">{category.name}</p>
                  <p className="text-xs text-slate-500">{category.toolCount} tools</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button variant="secondary" size="small" onClick={() => openEdit(category)}>
                  Edit
                </Button>
                <Button variant="ghost" size="small" onClick={() => setPendingDelete(category)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingCategory ? 'Edit Category' : 'Add Category'}>
        <form onSubmit={handleSubmit} className="space-y-4">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} />
          <Textarea label="Description" value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} maxLength={300} />
          <Input label="Icon (emoji)" value={form.icon} onChange={(e) => setForm({ ...form, icon: e.target.value })} />
          <Input label="Order" type="number" value={form.order} onChange={(e) => setForm({ ...form, order: Number(e.target.value) })} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : editingCategory ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete category?"
        message={pendingDelete ? `"${pendingDelete.name}" can only be deleted once it has no tools assigned.` : ''}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
