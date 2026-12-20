'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Check,
  ChevronRight,
  Globe,
  Heart,
  KeyRound,
  LayoutDashboard,
  LogOut,
  Pencil,
  Trash2,
  UtensilsCrossed,
} from 'lucide-react';
import { apiDelete, apiGet, apiPatch, apiPost, apiPut, apiRequest } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import type { Cuisine } from '@/lib/types';
import { useAuth, useI18n, useUi } from '@/components/providers';
import { AuthGuard } from '@/components/guards';
import {
  Button,
  Input,
  Modal,
  StatusBadge,
} from '@/components/ui';

function ProfileContent() {
  const { t, locale, setLocale, languages } = useI18n();
  const { user, isCustomer, isOwner, refreshUser, signOut } = useAuth();
  const { toast, confirm } = useUi();
  const router = useRouter();

  const [editOpen, setEditOpen] = useState(false);
  const [fullName, setFullName] = useState(user?.full_name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [saving, setSaving] = useState(false);

  const [tasteOpen, setTasteOpen] = useState(false);
  const [cuisines, setCuisines] = useState<Cuisine[]>([]);
  const [prefIds, setPrefIds] = useState<Set<string>>(new Set());
  const [tasteBusy, setTasteBusy] = useState(false);

  const [langOpen, setLangOpen] = useState(false);

  const [pwOpen, setPwOpen] = useState(false);
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    if (user) {
      setFullName(user.full_name || '');
      setPhone(user.phone || '');
    }
  }, [user]);

  const openEdit = () => {
    setFullName(user?.full_name || '');
    setPhone(user?.phone || '');
    setEditOpen(true);
  };

  const saveProfile = async () => {
    if (!fullName.trim()) {
      toast('error', t('errors.validation'));
      return;
    }
    setSaving(true);
    try {
      await apiPatch('/auth/me', {
        fullName: fullName.trim(),
        phone: phone.trim() || undefined,
      });
      await refreshUser();
      toast('success', t('profile.updated'));
      setEditOpen(false);
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setSaving(false);
    }
  };

  const openTaste = async () => {
    setTasteOpen(true);
    setTasteBusy(true);
    try {
      const [cs, prefs] = await Promise.all([
        apiGet<Cuisine[]>('/cuisines', { lang: locale }),
        apiGet<{ cuisines?: Cuisine[] }>('/users/me/preferences'),
      ]);
      setCuisines(Array.isArray(cs) ? cs : []);
      setPrefIds(new Set((prefs?.cuisines || []).map((c) => c.id)));
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setTasteBusy(false);
    }
  };

  const saveTaste = async () => {
    setTasteBusy(true);
    try {
      const data = await apiPut<{ cuisines?: Cuisine[] }>('/users/me/preferences', {
        cuisineIds: Array.from(prefIds),
      });
      setPrefIds(new Set((data?.cuisines || []).map((c) => c.id)));
      toast('success', t('profile.tasteSaved'));
      setTasteOpen(false);
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setTasteBusy(false);
    }
  };

  const changePassword = async () => {
    if (!currentPassword || newPassword.length < 8) {
      toast('error', t('errors.validation'));
      return;
    }
    setPwBusy(true);
    try {
      await apiPost('/auth/change-password', { currentPassword, newPassword });
      toast('success', t('profile.passwordChanged'));
      setPwOpen(false);
      await signOut();
      router.push('/login');
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setPwBusy(false);
    }
  };

  const signOutNow = async () => {
    await signOut();
    router.push('/');
  };

  const deleteAccount = async () => {
    const ok = await confirm({
      title: t('profile.deleteTitle'),
      message: t('profile.deleteMessage'),
      confirmLabel: t('profile.deleteConfirm'),
      destructive: true,
    });
    if (!ok) return;
    try {
      await apiRequest('/auth/me', { method: 'DELETE' });
      await signOut();
      toast('success', t('profile.deleteConfirm'));
      router.push('/');
    } catch (err) {
      toast('error', errorMessage(err));
    }
  };

  if (!user) return null;
  const displayName = user.full_name || user.email;

  const menuItem = (
    icon: React.ReactNode,
    title: string,
    subtitle: string | undefined,
    onClick: () => void,
    danger = false,
  ) => (
    <button
      type="button"
      onClick={onClick}
      className="flex w-full items-center gap-3 px-4 py-3.5 text-left transition hover:bg-cream"
    >
      <span
        className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full ${
          danger ? 'bg-red-50 text-red-600' : 'bg-cream text-ink'
        }`}
      >
        {icon}
      </span>
      <span className="min-w-0 flex-1">
        <span className={`block text-sm font-bold ${danger ? 'text-red-600' : 'text-ink'}`}>
          {title}
        </span>
        {subtitle ? <span className="mt-0.5 block text-xs text-muted">{subtitle}</span> : null}
      </span>
      <ChevronRight className="h-4 w-4 shrink-0 text-muted" />
    </button>
  );

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6">
      <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-coral">
        {t('nav.profile')}
      </p>
      <h1 className="mt-1 text-3xl font-black tracking-tight text-ink">{t('profile.title')}</h1>

      {/* Header card */}
      <div className="mt-6 flex items-center gap-4 rounded-3xl border border-line bg-white p-5 shadow-sm">
        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-sage text-2xl font-black text-ink">
          {displayName.slice(0, 1).toUpperCase()}
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate text-lg font-black text-ink">{displayName}</p>
          <p className="truncate text-sm text-muted">{user.email}</p>
          <div className="mt-1.5 flex items-center gap-2">
            <StatusBadge status={user.role} />
            <span className="text-xs font-semibold text-muted">
              {t(`status.${user.role}`) === `status.${user.role}` ? user.role : t(`status.${user.role}`)}
            </span>
          </div>
        </div>
      </div>

      {/* Account */}
      <p className="mt-7 mb-2 px-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
        {t('profile.account')}
      </p>
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {menuItem(<Pencil className="h-4 w-4" />, t('profile.edit'), t('profile.editSubtitle'), openEdit)}
        {isCustomer
          ? menuItem(
              <Heart className="h-4 w-4 text-coral" />,
              t('nav.savedSpots'),
              undefined,
              () => router.push('/favorites'),
            )
          : null}
        {isCustomer
          ? menuItem(
              <UtensilsCrossed className="h-4 w-4" />,
              t('profile.tasteTitle'),
              t('profile.tasteSubtitle'),
              openTaste,
            )
          : null}
        {isOwner
          ? menuItem(
              <LayoutDashboard className="h-4 w-4" />,
              t('nav.dashboard'),
              t('owner.myRestaurants'),
              () => router.push('/owner'),
            )
          : null}
      </div>

      {/* Preferences */}
      <p className="mt-7 mb-2 px-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
        {t('profile.preferences')}
      </p>
      <div className="overflow-hidden rounded-2xl border border-line bg-white">
        {menuItem(
          <Globe className="h-4 w-4" />,
          t('common.language'),
          locale.toUpperCase(),
          () => setLangOpen(true),
        )}
      </div>

      {/* Security */}
      <p className="mt-7 mb-2 px-1 text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">
        {t('profile.security')}
      </p>
      <div className="divide-y divide-line overflow-hidden rounded-2xl border border-line bg-white">
        {menuItem(<KeyRound className="h-4 w-4" />, t('profile.changePassword'), undefined, () => {
          setCurrentPassword('');
          setNewPassword('');
          setPwOpen(true);
        })}
        {menuItem(
          <LogOut className="h-4 w-4" />,
          t('nav.signOut'),
          undefined,
          signOutNow,
          true,
        )}
        {menuItem(
          <Trash2 className="h-4 w-4" />,
          t('profile.deleteConfirm'),
          undefined,
          deleteAccount,
          true,
        )}
      </div>

      {/* Edit profile */}
      <Modal open={editOpen} onClose={() => setEditOpen(false)} title={t('profile.edit')}>
        <div className="grid gap-4">
          <Input
            label={t('auth.fullName')}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
          />
          <Input
            label={t('auth.phone')}
            type="tel"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setEditOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button loading={saving} onClick={saveProfile}>
              {t('profile.saveProfile')}
            </Button>
          </div>
        </div>
      </Modal>

      {/* Taste preferences */}
      <Modal open={tasteOpen} onClose={() => setTasteOpen(false)} title={t('profile.tasteTitle')}>
        <p className="text-sm text-muted">{t('profile.tasteBlurb')}</p>
        <div className="mt-4 flex flex-wrap gap-2">
          {tasteBusy && cuisines.length === 0
            ? Array.from({ length: 8 }).map((_, i) => (
                <span key={i} className="h-9 w-24 animate-pulse rounded-full bg-sand" />
              ))
            : cuisines.map((c) => {
                const selected = prefIds.has(c.id);
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() =>
                      setPrefIds((prev) => {
                        const next = new Set(prev);
                        if (next.has(c.id)) next.delete(c.id);
                        else next.add(c.id);
                        return next;
                      })
                    }
                    className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-2 text-sm font-bold transition ${
                      selected
                        ? 'border-coral bg-sage text-ink'
                        : 'border-line bg-white text-ink hover:border-coral'
                    }`}
                  >
                    {selected ? <Check className="h-3.5 w-3.5 text-coral" /> : null}
                    {c.name}
                  </button>
                );
              })}
        </div>
        <div className="mt-5 flex justify-end gap-2">
          <Button variant="ghost" onClick={() => setTasteOpen(false)}>
            {t('common.cancel')}
          </Button>
          <Button loading={tasteBusy} onClick={saveTaste}>
            {t('profile.savePreferences')}
          </Button>
        </div>
      </Modal>

      {/* Language */}
      <Modal open={langOpen} onClose={() => setLangOpen(false)} title={t('language.appTitle')}>
        <p className="mb-4 text-sm text-muted">{t('language.chooseBlurb')}</p>
        <div className="grid max-h-[55vh] gap-2 overflow-y-auto pr-1">
          {(languages.length
            ? languages
            : [{ code: 'en', name: 'English', native_name: 'English' }]
          ).map((lang) => {
            const selected = locale === lang.code;
            return (
              <button
                key={lang.code}
                type="button"
                onClick={async () => {
                  await setLocale(lang.code);
                  setLangOpen(false);
                }}
                className={`flex items-center gap-3 rounded-2xl border px-4 py-3 text-left transition ${
                  selected ? 'border-coral bg-sage' : 'border-line bg-white hover:bg-cream'
                }`}
              >
                <span className="w-9 text-xs font-extrabold text-coral">
                  {lang.code.toUpperCase()}
                </span>
                <span className="flex-1 text-sm font-bold text-ink">
                  {lang.native_name || lang.name}
                </span>
                {selected ? <Check className="h-4 w-4 text-coral" /> : null}
              </button>
            );
          })}
        </div>
      </Modal>

      {/* Change password */}
      <Modal open={pwOpen} onClose={() => setPwOpen(false)} title={t('profile.changePassword')}>
        <div className="grid gap-4">
          <Input
            label={t('auth.currentPassword')}
            type="password"
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
          />
          <Input
            label={t('profile.newPasswordMin')}
            type="password"
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            minLength={8}
          />
          <div className="flex justify-end gap-2">
            <Button variant="ghost" onClick={() => setPwOpen(false)}>
              {t('common.cancel')}
            </Button>
            <Button loading={pwBusy} onClick={changePassword}>
              {t('profile.change')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default function ProfilePage() {
  return (
    <AuthGuard>
      <ProfileContent />
    </AuthGuard>
  );
}
