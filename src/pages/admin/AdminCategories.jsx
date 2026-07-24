import { useCallback, useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, FolderTree } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Textarea from '../../components/ui/Textarea.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Tooltip from '../../components/ui/Tooltip.jsx';
import Reveal from '../../components/motion/Reveal.jsx';
import Stagger, { StaggerItem } from '../../components/motion/Stagger.jsx';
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
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Manage Categories</h1>
            <p className="mt-2 text-sm text-foreground-secondary">Organize the directory into investigative disciplines.</p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Category
          </Button>
        </div>
      </Reveal>

      <div className="mt-6 space-y-3">
        {categories === null ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-16" />)
        ) : categories.length === 0 ? (
          <EmptyState icon={FolderTree} title="No categories yet" description="Add your first category to start organizing tools." />
        ) : (
          <Stagger mode="mount" itemKey={categories.map((c) => c._id).join(',')} className="space-y-3">
            {categories.map((category) => (
              <StaggerItem key={category._id}>
                <Card glow={false} className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div className="flex items-center gap-3">
                    <span className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-white/[0.03] text-xl">
                      {category.icon}
                    </span>
                    <div>
                      <p className="font-semibold text-foreground">{category.name}</p>
                      <p className="text-xs text-foreground-muted">{category.toolCount} tools</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <Tooltip content="Edit category">
                      <Button variant="secondary" size="small" onClick={() => openEdit(category)} aria-label={`Edit ${category.name}`}>
                        <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </Tooltip>
                    <Tooltip content="Delete category">
                      <Button variant="ghost" size="small" onClick={() => setPendingDelete(category)} aria-label={`Delete ${category.name}`}>
                        <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                      </Button>
                    </Tooltip>
                  </div>
                </Card>
              </StaggerItem>
            ))}
          </Stagger>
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
