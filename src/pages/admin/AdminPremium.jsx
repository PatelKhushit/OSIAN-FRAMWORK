import { useCallback, useEffect, useState } from 'react';
import { Plus, Trash2, Sparkles } from 'lucide-react';
import Card from '../../components/ui/Card.jsx';
import Badge from '../../components/ui/Badge.jsx';
import Button from '../../components/ui/Button.jsx';
import Select from '../../components/ui/Select.jsx';
import Input from '../../components/ui/Input.jsx';
import Modal from '../../components/ui/Modal.jsx';
import ConfirmDialog from '../../components/ui/ConfirmDialog.jsx';
import Skeleton from '../../components/ui/Skeleton.jsx';
import EmptyState from '../../components/ui/EmptyState.jsx';
import Tooltip from '../../components/ui/Tooltip.jsx';
import Reveal from '../../components/motion/Reveal.jsx';
import Stagger, { StaggerItem } from '../../components/motion/Stagger.jsx';
import { useToast } from '../../contexts/toast.jsx';
import * as premiumApi from '../../api/premiumServices.api.js';
import * as toolsApi from '../../api/tools.api.js';

const PLANS = ['Featured', 'Sponsored', 'Verified Partner'];
const EMPTY_FORM = { tool: '', planName: 'Featured', priority: 0 };

export default function AdminPremium() {
  const [services, setServices] = useState(null);
  const [allTools, setAllTools] = useState([]);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [saving, setSaving] = useState(false);
  const [pendingDelete, setPendingDelete] = useState(null);
  const toast = useToast();

  const load = useCallback(() => {
    premiumApi
      .listPremiumServices()
      .then((res) => setServices(res.data || []))
      .catch(() => setServices([]));
  }, []);

  useEffect(() => {
    load();
  }, [load]);
  useEffect(() => {
    toolsApi.listTools({ limit: 60, sort: 'alphabetical' }).then((res) => setAllTools(res.data || []));
  }, []);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setSaving(true);
    try {
      await premiumApi.createPremiumService(form);
      toast.success('Premium listing created');
      setModalOpen(false);
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to create premium listing');
    } finally {
      setSaving(false);
    }
  };

  const handleToggleActive = async (service) => {
    try {
      await premiumApi.updatePremiumService(service._id, { isActive: !service.isActive });
      toast.success(service.isActive ? 'Listing deactivated' : 'Listing reactivated');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to update listing');
    }
  };

  const handleDelete = async () => {
    const service = pendingDelete;
    setPendingDelete(null);
    try {
      await premiumApi.deletePremiumService(service._id);
      toast.success('Premium listing removed');
      load();
    } catch (error) {
      toast.error(error.response?.data?.message || 'Unable to remove listing');
    }
  };

  return (
    <div>
      <Reveal>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">Premium Listings</h1>
            <p className="mt-2 text-sm text-foreground-secondary">Feature or sponsor tools on the landing page.</p>
          </div>
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" aria-hidden="true" />
            Add Premium Listing
          </Button>
        </div>
      </Reveal>

      <div className="mt-6 space-y-3">
        {services === null ? (
          Array.from({ length: 3 }).map((_, i) => <Skeleton key={i} className="h-20" />)
        ) : services.length === 0 ? (
          <EmptyState icon={Sparkles} title="No premium listings yet" description="Feature a tool to give it priority placement." />
        ) : (
          <Stagger mode="mount" itemKey={services.map((s) => s._id).join(',')} className="space-y-3">
            {services.map((service) => (
              <StaggerItem key={service._id}>
                <Card glow={false} className="flex flex-wrap items-center justify-between gap-4 p-5">
                  <div>
                    <p className="font-semibold text-foreground">{service.tool?.name}</p>
                    <p className="mt-1 text-xs text-foreground-muted">
                      {service.planName} • priority {service.priority}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <Badge variant={service.isActive ? 'success' : 'default'}>{service.isActive ? 'Active' : 'Inactive'}</Badge>
                    <Button variant="secondary" size="small" onClick={() => handleToggleActive(service)}>
                      {service.isActive ? 'Deactivate' : 'Activate'}
                    </Button>
                    <Tooltip content="Remove listing">
                      <Button variant="ghost" size="small" onClick={() => setPendingDelete(service)} aria-label={`Remove ${service.tool?.name} premium listing`}>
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

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title="Add Premium Listing">
        <form onSubmit={handleSubmit} className="space-y-4">
          <Select label="Tool" value={form.tool} onChange={(e) => setForm({ ...form, tool: e.target.value })} required>
            <option value="">Select a tool</option>
            {allTools.map((tool) => (
              <option key={tool._id} value={tool._id}>
                {tool.name}
              </option>
            ))}
          </Select>
          <Select label="Plan" value={form.planName} onChange={(e) => setForm({ ...form, planName: e.target.value })}>
            {PLANS.map((plan) => (
              <option key={plan} value={plan}>
                {plan}
              </option>
            ))}
          </Select>
          <Input label="Priority" type="number" value={form.priority} onChange={(e) => setForm({ ...form, priority: Number(e.target.value) })} />
          <div className="flex justify-end gap-3">
            <Button type="button" variant="secondary" onClick={() => setModalOpen(false)}>
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? 'Saving…' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>

      <ConfirmDialog
        open={!!pendingDelete}
        title="Remove premium listing?"
        message="The tool will no longer appear as premium/featured."
        confirmLabel="Remove"
        danger
        onConfirm={handleDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </div>
  );
}
