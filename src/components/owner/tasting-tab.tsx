'use client';

import { useCallback, useEffect, useState } from 'react';
import { Pencil, Plus, Trash2, UtensilsCrossed, X } from 'lucide-react';
import { apiDelete, apiGet, apiPatch, apiPost } from '@/lib/api';
import { errorMessage, fmtMoney } from '@/lib/format';
import { TASTING_COURSE_TYPES } from '@/lib/constants';
import type { TastingMenu } from '@/lib/types';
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

type CourseDraft = {
  name: string;
  description: string;
  courseType: string;
  isOptional: boolean;
};

type MenuDraft = {
  id?: string;
  name: string;
  description: string;
  priceVnd: string;
  minGuests: string;
  maxGuests: string;
  welcomeDrinkIncluded: boolean;
  welcomeDrinkDescription: string;
  isActive: boolean;
  dietaryNotes: string;
  courses: CourseDraft[];
};

export function TastingTab({ restaurantId }: { restaurantId: string }) {
  const { t } = useI18n();
  const { toast, confirm } = useUi();
  const [menus, setMenus] = useState<TastingMenu[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState(false);
  const [draft, setDraft] = useState<MenuDraft | null>(null);
  const [busy, setBusy] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await apiGet<TastingMenu[]>(
        `/owner/restaurants/${restaurantId}/tasting-menus`,
        { includeInactive: 'true' },
      );
      setMenus(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setLoading(false);
    }
  }, [restaurantId]);

  useEffect(() => {
    load();
  }, [load]);

  const openNew = () => {
    setDraft({
      name: '',
      description: '',
      priceVnd: '',
      minGuests: '1',
      maxGuests: '10',
      welcomeDrinkIncluded: false,
      welcomeDrinkDescription: '',
      isActive: true,
      dietaryNotes: '',
      courses: [{ name: '', description: '', courseType: 'course', isOptional: false }],
    });
    setOpen(true);
  };

  const openEdit = (m: TastingMenu) => {
    setDraft({
      id: m.id,
      name: m.name,
      description: m.description || '',
      priceVnd: String(m.price_vnd ?? ''),
      minGuests: String(m.min_guests ?? 1),
      maxGuests: String(m.max_guests ?? 10),
      welcomeDrinkIncluded: Boolean(m.welcome_drink_included),
      welcomeDrinkDescription: m.welcome_drink_description || '',
      isActive: m.is_active !== false,
      dietaryNotes: m.dietary_notes || '',
      courses: (m.courses || []).map((c) => ({
        name: c.name,
        description: c.description || '',
        courseType: c.course_type || 'course',
        isOptional: Boolean(c.is_optional),
      })),
    });
    setOpen(true);
  };

  const save = async () => {
    if (!draft || draft.name.trim().length < 2) {
      toast('error', t('errors.validation'));
      return;
    }
    setBusy(true);
    try {
      const body = {
        name: draft.name.trim(),
        description: draft.description.trim() || undefined,
        priceVnd: Number(draft.priceVnd) || 0,
        welcomeDrinkIncluded: draft.welcomeDrinkIncluded,
        welcomeDrinkDescription: draft.welcomeDrinkIncluded
          ? draft.welcomeDrinkDescription.trim() || undefined
          : undefined,
        isActive: draft.isActive,
        minGuests: Number(draft.minGuests) || 1,
        maxGuests: Number(draft.maxGuests) || 10,
        dietaryNotes: draft.dietaryNotes.trim() || undefined,
        courses: draft.courses
          .filter((c) => c.name.trim())
          .map((c) => ({
            name: c.name.trim(),
            description: c.description.trim() || undefined,
            courseType: c.courseType,
            isOptional: c.isOptional,
          })),
      };
      if (draft.id) {
        await apiPatch(`/owner/tasting-menus/${draft.id}`, body);
      } else {
        await apiPost(`/owner/restaurants/${restaurantId}/tasting-menus`, body);
      }
      toast('success', t('success.saved'));
      setOpen(false);
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (m: TastingMenu) => {
    const ok = await confirm({
      title: t('owner.deleteTastingMenu'),
      message: t('owner.cannotUndo'),
      confirmLabel: t('common.delete'),
      destructive: true,
    });
    if (!ok) return;
    try {
      await apiDelete(`/owner/tasting-menus/${m.id}`);
      toast('success', t('success.deleted'));
      load();
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  if (loading && menus.length === 0) return <PageLoader />;
  if (error) return <ErrorState message={error} onRetry={load} />;

  return (
    <div>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-extrabold text-ink">{t('owner.tastingMenus')}</h2>
        <Button onClick={openNew}>
          <Plus className="h-4 w-4" /> {t('owner.addTastingMenu')}
        </Button>
      </div>

      {menus.length === 0 ? (
        <EmptyState
          icon={<UtensilsCrossed className="h-6 w-6" />}
          title={t('owner.noTastingMenus')}
          subtitle={t('owner.noTastingMenusSubtitle')}
          action={
            <Button onClick={openNew}>
              <Plus className="h-4 w-4" /> {t('owner.addTastingMenu')}
            </Button>
          }
        />
      ) : (
        <div className="grid gap-3">
          {menus.map((m) => (
            <div key={m.id} className="rounded-2xl border border-line bg-white p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <p className="text-base font-extrabold text-ink">{m.name}</p>
                  <p className="mt-0.5 text-xs text-muted">
                    {fmtMoney(m.price_vnd, 'VND')} · {(m.courses || []).length} {t('owner.courses')} ·{' '}
                    {m.is_active !== false ? t('owner.available') : t('owner.unavailable')}
                  </p>
                  {m.description ? (
                    <p className="mt-1 text-sm text-muted">{m.description}</p>
                  ) : null}
                </div>
                <div className="flex shrink-0 gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(m)}
                    title={t('owner.editTastingMenu')}
                    className="rounded-full p-2 text-muted hover:bg-cream hover:text-ink"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => remove(m)}
                    title={t('common.delete')}
                    className="rounded-full p-2 text-muted hover:bg-red-50 hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      <Modal
        open={open && Boolean(draft)}
        onClose={() => setOpen(false)}
        title={draft?.id ? t('owner.editTastingMenu') : t('owner.addTastingMenu')}
        maxWidth="max-w-2xl"
      >
        {draft ? (
          <div className="grid gap-4">
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('owner.name')}
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
              />
              <Input
                label={`${t('common.price')} (VND)`}
                type="number"
                min={0}
                value={draft.priceVnd}
                onChange={(e) => setDraft({ ...draft, priceVnd: e.target.value })}
              />
            </div>
            <Textarea
              label={t('owner.descriptionOptional')}
              rows={2}
              value={draft.description}
              onChange={(e) => setDraft({ ...draft, description: e.target.value })}
            />
            <div className="grid gap-4 sm:grid-cols-2">
              <Input
                label={t('owner.minGuests')}
                type="number"
                min={1}
                value={draft.minGuests}
                onChange={(e) => setDraft({ ...draft, minGuests: e.target.value })}
              />
              <Input
                label={t('owner.maxGuests')}
                type="number"
                min={1}
                value={draft.maxGuests}
                onChange={(e) => setDraft({ ...draft, maxGuests: e.target.value })}
              />
            </div>
            <Toggle
              checked={draft.welcomeDrinkIncluded}
              onChange={(v) => setDraft({ ...draft, welcomeDrinkIncluded: v })}
              label={t('owner.welcomeDrink')}
            />
            {draft.welcomeDrinkIncluded ? (
              <Input
                label={t('owner.welcomeDrinkDesc')}
                value={draft.welcomeDrinkDescription}
                onChange={(e) => setDraft({ ...draft, welcomeDrinkDescription: e.target.value })}
              />
            ) : null}
            <Toggle
              checked={draft.isActive}
              onChange={(v) => setDraft({ ...draft, isActive: v })}
              label={t('owner.available')}
            />
            <Textarea
              label={t('owner.dietaryNotes')}
              rows={2}
              value={draft.dietaryNotes}
              onChange={(e) => setDraft({ ...draft, dietaryNotes: e.target.value })}
            />

            <div>
              <div className="mb-2 flex items-center justify-between">
                <span className="text-sm font-extrabold text-ink">{t('owner.courses')}</span>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      courses: [
                        ...draft.courses,
                        { name: '', description: '', courseType: 'course', isOptional: false },
                      ],
                    })
                  }
                >
                  <Plus className="h-3.5 w-3.5" /> {t('owner.addCourse')}
                </Button>
              </div>
              <div className="grid gap-2">
                {draft.courses.map((course, i) => (
                  <div key={i} className="rounded-xl border border-line p-3">
                    <div className="flex items-start gap-2">
                      <div className="grid flex-1 gap-2 sm:grid-cols-2">
                        <Input
                          label={t('owner.courseName')}
                          value={course.name}
                          onChange={(e) => {
                            const next = [...draft.courses];
                            next[i] = { ...course, name: e.target.value };
                            setDraft({ ...draft, courses: next });
                          }}
                        />
                        <Select
                          label={t('owner.category')}
                          value={course.courseType}
                          onChange={(e) => {
                            const next = [...draft.courses];
                            next[i] = { ...course, courseType: e.target.value };
                            setDraft({ ...draft, courses: next });
                          }}
                        >
                          {TASTING_COURSE_TYPES.map((type) => (
                            <option key={type} value={type}>
                              {type}
                            </option>
                          ))}
                        </Select>
                        <Input
                          label={t('owner.descriptionOptional')}
                          value={course.description}
                          onChange={(e) => {
                            const next = [...draft.courses];
                            next[i] = { ...course, description: e.target.value };
                            setDraft({ ...draft, courses: next });
                          }}
                        />
                        <label className="mt-6 flex items-center gap-2 text-sm font-semibold text-ink">
                          <input
                            type="checkbox"
                            checked={course.isOptional}
                            onChange={(e) => {
                              const next = [...draft.courses];
                              next[i] = { ...course, isOptional: e.target.checked };
                              setDraft({ ...draft, courses: next });
                            }}
                            className="h-4 w-4 accent-[#e25b45]"
                          />
                          {t('common.optional')}
                        </label>
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({ ...draft, courses: draft.courses.filter((_, idx) => idx !== i) })
                        }
                        className="rounded-full p-2 text-muted hover:bg-red-50 hover:text-red-600"
                        aria-label={t('common.remove')}
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setOpen(false)}>
                {t('common.cancel')}
              </Button>
              <Button loading={busy} onClick={save}>
                {t('common.save')}
              </Button>
            </div>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
