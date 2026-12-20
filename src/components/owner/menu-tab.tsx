'use client';

import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, UtensilsCrossed } from 'lucide-react';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/api';
import { errorMessage, fmtMoney } from '@/lib/format';
import type { MenuCategory, MenuItem } from '@/lib/types';
import { useI18n, useUi } from '@/components/providers';
import {
  Button,
  EmptyState,
  ErrorState,
  Input,
  Modal,
  PageLoader,
  Select,
  Textarea,
  Toggle,
} from '@/components/ui';

type ItemDraft = {
  id?: string;
  categoryId: string;
  name: string;
  price: string;
  description: string;
  dietaryNotes: string;
  isSignature: boolean;
  isVegetarian: boolean;
  isVegan: boolean;
  isGlutenFree: boolean;
  isNutFree: boolean;
  isAvailable: boolean;
};

export function MenuTab({ restaurantId }: { restaurantId: string }) {
  const { t } = useI18n();
  const { toast, confirm } = useUi();
  const [categories, setCategories] = useState<MenuCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [catOpen, setCatOpen] = useState(false);
  const [catName, setCatName] = useState('');
  const [catDescription, setCatDescription] = useState('');

  const [itemModal, setItemModal] = useState(false);
  const [draft, setDraft] = useState<ItemDraft | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<MenuCategory[]>(`/owner/restaurants/${restaurantId}/menu`, {
        includeUnavailable: 'true',
      });
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    load();
  }, [load]);

  const createCategory = async () => {
    if (catName.trim().length < 2) {
      toast('error', t('owner.newCategory'));
      return;
    }
    setBusy(true);
    try {
      await apiPost(`/owner/restaurants/${restaurantId}/menu/categories`, {
        name: catName.trim(),
        description: catDescription.trim() || undefined,
      });
      toast('success', t('success.saved'));
      setCatOpen(false);
      setCatName('');
      setCatDescription('');
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteCategory = async (cat: MenuCategory) => {
    const ok = await confirm({
      title: `${t('common.delete')} — ${cat.name}`,
      message: t('owner.cannotUndo'),
      confirmLabel: t('common.delete'),
      destructive: true,
    });
    if (!ok) return;
    try {
      await apiDelete(`/owner/menu/categories/${cat.id}`);
      toast('success', t('success.deleted'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  const openItem = (categoryId: string, item?: MenuItem) => {
    setDraft({
      id: item?.id,
      categoryId,
      name: item?.name || '',
      price: item?.price !== undefined && item?.price !== null ? String(item.price) : '',
      description: item?.description || '',
      dietaryNotes: item?.dietary_notes || '',
      isSignature: Boolean(item?.is_signature),
      isVegetarian: Boolean(item?.is_vegetarian),
      isVegan: Boolean(item?.is_vegan),
      isGlutenFree: Boolean(item?.is_gluten_free),
      isNutFree: Boolean(item?.is_nut_free),
      isAvailable: item?.is_available !== false,
    });
    setItemModal(true);
  };

  const saveItem = async () => {
    if (!draft) return;
    if (draft.name.trim().length < 2 || draft.price.trim() === '' || Number.isNaN(Number(draft.price))) {
      toast('error', t('errors.validation'));
      return;
    }
    setBusy(true);
    try {
      const body = {
        categoryId: draft.categoryId,
        name: draft.name.trim(),
        price: Number(draft.price),
        currency: 'VND',
        description: draft.description.trim() || undefined,
        dietaryNotes: draft.dietaryNotes.trim() || undefined,
        isSignature: draft.isSignature,
        isVegetarian: draft.isVegetarian,
        isVegan: draft.isVegan,
        isGlutenFree: draft.isGlutenFree,
        isNutFree: draft.isNutFree,
        isAvailable: draft.isAvailable,
      };
      if (draft.id) {
        await apiPatch(`/owner/menu/items/${draft.id}`, body);
      } else {
        await apiPost(`/owner/restaurants/${restaurantId}/menu/items`, body);
      }
      toast('success', t('success.saved'));
      setItemModal(false);
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const deleteItem = async (item: MenuItem) => {
    const ok = await confirm({
      title: t('owner.deleteDish'),
      message: t('owner.deleteDishMessage', { name: item.name }),
      confirmLabel: t('common.delete'),
      destructive: true,
    });
    if (!ok) return;
    try {
      await apiDelete(`/owner/menu/items/${item.id}`);
      toast('success', t('success.deleted'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  if (loading && categories.length === 0) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-ink">{t('owner.menuTab')}</h2>
        <Button onClick={() => setCatOpen(true)}>
          <Plus className="h-4 w-4" /> {t('owner.newCategory')}
        </Button>
      </div>

      {categories.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" />}
          title={t('owner.noMenu')}
          subtitle={t('owner.noMenuSubtitle')}
          action={
            <Button onClick={() => setCatOpen(true)}>
              <Plus className="h-4 w-4" /> {t('owner.newCategory')}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-5">
          {categories.map((cat) => (
            <div key={cat.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-extrabold text-coral">{cat.name}</h3>
                  {cat.description ? (
                    <p className="mt-0.5 text-xs text-muted">{cat.description}</p>
                  ) : null}
                </div>
                <div className="flex shrink-0 gap-1.5">
                  <Button size="sm" variant="outline" onClick={() => openItem(cat.id)}>
                    <Plus className="h-3.5 w-3.5" /> {t('owner.addDish')}
                  </Button>
                  <button
                    type="button"
                    onClick={() => deleteCategory(cat)}
                    title={t('common.delete')}
                    className="rounded-full p-2 text-muted hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <div className="mt-3 grid gap-2">
                {(cat.items || []).length === 0 ? (
                  <p className="rounded-xl bg-cream/70 px-4 py-3 text-sm text-muted">
                    {t('owner.noMenu')}
                  </p>
                ) : (
                  (cat.items || []).map((item) => (
                    <div
                      key={item.id}
                      className="flex items-start gap-3 rounded-xl border border-line px-3.5 py-3"
                    >
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-baseline gap-x-2">
                          <span className="text-sm font-extrabold text-ink">{item.name}</span>
                          {!item.is_available ? (
                            <span className="rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-bold text-stone-600">
                              {t('owner.unavailable')}
                            </span>
                          ) : null}
                          {item.is_signature ? (
                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-bold text-amber-800">
                              Signature
                            </span>
                          ) : null}
                        </div>
                        {item.description ? (
                          <p className="mt-0.5 text-xs text-muted">{item.description}</p>
                        ) : null}
                        <p className="mt-1 text-xs font-bold text-ink">
                          {fmtMoney(item.price, item.currency || 'VND')}
                        </p>
                      </div>
                      <div className="flex shrink-0 gap-1">
                        <button
                          type="button"
                          onClick={() => openItem(cat.id, item)}
                          title={t('owner.editDish')}
                          className="rounded-full p-2 text-muted hover:bg-cream hover:text-ink"
                        >
                          <Pencil className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteItem(item)}
                          title={t('common.delete')}
                          className="rounded-full p-2 text-muted hover:bg-red-50 hover:text-red-600"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* New category */}
      <Modal open={catOpen} onClose={() => setCatOpen(false)} title={t('owner.newCategory')}>
        <div className="grid gap-4">
          <Input
            label={t('owner.name')}
            placeholder={t('owner.newCategoryHint')}
            value={catName}
            onChange={(e) => setCatName(e.target.value)}
          />
          <Textarea
            label={t('owner.descriptionOptional')}
            rows={2}
            value={catDescription}
            onChange={(e) => setCatDescription(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setCatOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button loading={busy} onClick={createCategory}>
              {t('owner.create')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Dish modal */}
      <Modal
        open={itemModal && Boolean(draft)}
        onClose={() => setItemModal(false)}
        title={draft?.id ? t('owner.editDish') : t('owner.addDish')}
      >
        {draft ? (
          <div className="grid gap-4">
            <Select
              label={t('owner.category')}
              value={draft.categoryId}
              onChange={(e) => setDraft({ ...draft, categoryId: e.target.value })}
            >
              {categories.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.name}
                </option>
              ))}
            </Select>
            <Input
              label={t('owner.dishName')}
              value={draft.name}
              onChange={(e) => setDraft({ ...draft, name: e.target.value })}
            />
            <Input
              label={`${t('common.price')} (VND)`}
              type="number"
              min={0}
              value={draft.price}
              onChange={(e) => setDraft({ ...draft, price: e.target.value })}
            />
            <Textarea
              label={t('owner.descriptionOptional')}
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
            <Textarea
              label={t('owner.dietaryNotes')}
              rows={2}
              value={draft.dietaryNotes}
              onChange={(e) => setDraft({ ...draft, dietaryNotes: e.target.value })}
            />
            <div className="grid gap-2 sm:grid-cols-2">
              <Toggle
                checked={draft.isAvailable}
                onChange={(v) => setDraft({ ...draft, isAvailable: v })}
                label={t('owner.available')}
              />
              <Toggle
                checked={draft.isSignature}
                onChange={(v) => setDraft({ ...draft, isSignature: v })}
                label={t('owner.signatureDishFlag')}
              />
              <Toggle
                checked={draft.isVegetarian}
                onChange={(v) => setDraft({ ...draft, isVegetarian: v })}
                label="Vegetarian"
              />
              <Toggle
                checked={draft.isVegan}
                onChange={(v) => setDraft({ ...draft, isVegan: v })}
                label="Vegan"
              />
              <Toggle
                checked={draft.isGlutenFree}
                onChange={(v) => setDraft({ ...draft, isGlutenFree: v })}
                label="Gluten free"
              />
              <Toggle
                checked={draft.isNutFree}
                onChange={(v) => setDraft({ ...draft, isNutFree: v })}
                label="Nut free"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setItemModal(false)}>
                {t('common.cancel')}
              </Button>
              <Button loading={busy} onClick={saveItem}>
                {t('common.save')}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
