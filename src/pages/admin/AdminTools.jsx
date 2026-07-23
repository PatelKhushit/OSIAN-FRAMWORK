import { useCallback, useEffect, useState } from 'react';
import Card from '../../components/ui/Card.jsx';
import Button from '../../components/ui/Button.jsx';
import Input from '../../components/ui/Input.jsx';
import Select from '../../components/ui/Select.jsx';
import Textarea from '../../components/ui/Textarea.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Pagination from '../../components/ui/Pagination.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import { useToast } from '../../contexts/toast.jsx';
import { useDebounce } from '../../hooks/useDebounce.js';
import * as toolsApi from '../../api/tools.api.js';
import * as categoriesApi from '../../api/categories.api.js';

const EMPTY_FORM = {
  name: '',
  description: '',
  shortDescription: '',
  link: '',
  logoUrl: '',
  category: '',
  tags: '',
  pricingType: 'Free',
  sourceType: 'Website',
};
const PRICING_TYPES = ['Free', 'Freemium', 'Paid', 'Open Source'];
const SOURCE_TYPES = ['Website', 'GitHub'];

export default function AdminTools() {
  const [tools, setTools] = useState(null);
  const [pagination, setPagination] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const debouncedSearch = useDebounce(search, 300);
  const [categories, setCategories] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingTool, setEditingTool] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    toolsApi
      .listTools({ search: debouncedSearch, page, limit: 10, sort: 'newest' })
      .then((res) => {
        setTools(res.data);
        setPagination(res.pagination);
      })
      .catch(() => setTools([]));
  }, [debouncedSearch, page]);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    categoriesApi.listCategories().then((res) => setCategories(res.data || []));
  }, []);

  const openCreate = () => {
    setEditingTool(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (tool) => {
    setEditingTool(tool);
    setForm({
      name: tool.name,
      description: tool.description,
      shortDescription: tool.shortDescription || '',
      link: tool.link,
      logoUrl: tool.logoUrl || '',
      category: tool.category?._id || '',
      tags: (tool.tags || []).join(', '),
      pricingType: tool.pricingType,
      sourceType: tool.sourceType,
    });
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    const payload = {
      ...form,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    };
    try {
      if (editingTool) {
        await toolsApi.updateTool(editingTool._id, payload);
        toast.success('Tool updated');
      } else {
        await toolsApi.createTool(payload);
        toast.success('Tool created');
      }
      setModalOpen(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to save tool');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    const tool = pendingDelete;
    setPendingDelete(null);
    try {
      await toolsApi.deleteTool(tool._id);
      toast.success(`Deleted ${tool.name}`);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to delete tool');
    }
  };

  return (
    <div>
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold text-white">Manage Tools</h1>
          <p className="mt-2 text-sm text-slate-400">Add, edit, and remove OSINT tools from the directory.</p>
        </div>
        <Button onClick={openCreate}>+ Add Tool</Button>
      </div>

      <Input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search tools…" className="mt-6 max-w-sm" />

      <div className="mt-6 space-y-3">
        {tools === null ? (
          Array.from({ length: 5 }).map((_, i) => <Skeleton key={i} className="h-20" />)
        ) : tools.length === 0 ? (
          <p className="text-sm text-slate-400">No tools found.</p>
        ) : (
          tools.map((tool) => (
            <Card key={tool._id} className="flex flex-wrap items-center justify-between gap-4 p-5">
              <div>
                <p className="font-semibold text-white">{tool.name}</p>
                <p className="mt-1 text-xs text-slate-500">
                  {tool.category?.name} • {tool.pricingType} • {tool.sourceType}
                </p>
              </div>
              <div className="flex items-center gap-2">
                {tool.isPremiumListing && <Badge variant="warning">Premium</Badge>}
                <Button variant="secondary" size="small" onClick={() => openEdit(tool)}>
                  Edit
                </Button>
                <Button variant="ghost" size="small" onClick={() => setPendingDelete(tool)}>
                  Delete
                </Button>
              </div>
            </Card>
          ))
        )}
      </div>

      <Pagination pagination={pagination} onPageChange={setPage} />

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editingTool ? 'Edit Tool' : 'Add Tool'}>
        <form onSubmit={handleSubmit} className="max-h-[70vh] space-y-4 overflow-y-auto pr-1">
          <Input label="Name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required minLength={2} />
          <Textarea
            label="Description"
            value={form.description}
            onChange={(e) => setForm({ ...form, description: e.target.value })}
            required
            minLength={10}
            rows={3}
          />
          <Input
            label="Short description"
            value={form.shortDescription}
            onChange={(e) => setForm({ ...form, shortDescription: e.target.value })}
            maxLength={160}
          />
          <Input label="Link" type="url" value={form.link} onChange={(e) => setForm({ ...form, link: e.target.value })} required />
          <Input label="Logo URL" value={form.logoUrl} onChange={(e) => setForm({ ...form, logoUrl: e.target.value })} />
          <Select label="Category" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required>
            <option value="">Select a category</option>
            {categories.map((cat) => (
              <option key={cat._id} value={cat._id}>
                {cat.name}
              </option>
            ))}
          </Select>
          <Input label="Tags (comma separated)" value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} />
          <div className="grid grid-cols-2 gap-4">
            <Select label="Pricing" value={form.pricingType} onChange={(e) => setForm({ ...form, pricingType: e.target.value })}>
              {PRICING_TYPES.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </Select>
            <Select label="Source" value={form.sourceType} onChange={(e) => setForm({ ...form, sourceType: e.target.value })}>
              {SOURCE_TYPES.map((s) => (
                <option key={s} value={s}>
                  {s}
                </option>
              ))}
            </Select>
          </div>
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : editingTool ? 'Update Tool' : 'Create Tool'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Delete tool?"
        message={pendingDelete ? `This will permanently remove "${pendingDelete.name}" and its favorites/reviews.` : ''}
        confirmLabel="Delete"
        danger
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
