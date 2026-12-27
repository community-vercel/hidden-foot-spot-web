'use client';

import {
  useEffect,
  useRef,
  useState,
  type ButtonHTMLAttributes,
  type InputHTMLAttributes,
  type ReactNode,
  type SelectHTMLAttributes,
  type TextareaHTMLAttributes,
} from 'react';
import {
  AlertTriangle,
  ChevronLeft,
  ChevronRight,
  ImageOff,
  Loader2,
  Upload,
  X,
} from 'lucide-react';
import { uploadImages } from '@/lib/api';
import { resolveImage } from '@/lib/format';

export const inputCls =
  'w-full rounded-lg border border-line bg-white px-3.5 py-2.5 text-sm text-ink placeholder-muted/70 outline-none transition focus:border-ink focus:ring-2 focus:ring-ink/10 disabled:bg-cream disabled:text-muted';

export const labelCls = 'mb-1.5 block text-sm font-medium text-ink';

type BtnVariant = 'primary' | 'dark' | 'outline' | 'ghost' | 'danger' | 'dangerOutline';
type BtnSize = 'sm' | 'md' | 'lg';

interface BtnProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: BtnVariant;
  size?: BtnSize;
  loading?: boolean;
}

export function Button({
  variant = 'primary',
  size = 'md',
  loading,
  className = '',
  children,
  disabled,
  ...rest
}: BtnProps) {
  const variants: Record<BtnVariant, string> = {
    primary: 'bg-coral text-white hover:bg-coraldark shadow-sm disabled:bg-coral/60',
    dark: 'bg-ink text-white hover:bg-ink/90 shadow-sm disabled:bg-ink/50',
    outline: 'border border-line bg-white text-ink hover:bg-cream disabled:opacity-50',
    ghost: 'text-ink hover:bg-sand disabled:opacity-50',
    danger: 'bg-red-600 text-white hover:bg-red-700 disabled:bg-red-600/60',
    dangerOutline: 'border border-red-200 bg-white text-red-700 hover:bg-red-50 disabled:opacity-60',
  };
  const sizes: Record<BtnSize, string> = {
    sm: 'px-3 py-1.5 text-xs gap-1.5',
    md: 'px-4 py-2.5 text-sm gap-2',
    lg: 'px-6 py-3.5 text-[15px] gap-2',
  };
  return (
    <button
      type={rest.type || 'button'}
      className={`inline-flex items-center justify-center rounded-lg font-medium transition disabled:cursor-not-allowed ${variants[variant]} ${sizes[size]} ${className}`}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : null}
      {children}
    </button>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  hint?: string;
}

export function Input({ label, hint, id, className = '', ...rest }: InputProps) {
  const inputId = id || rest.name;
  return (
    <div>
      {label ? (
        <label htmlFor={inputId} className={labelCls}>
          {label}
        </label>
      ) : null}
      <input id={inputId} className={`${inputCls} ${className}`} {...rest} />
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

interface ImageUploadProps {
  label?: string;
  hint?: string;
  value?: string | null;
  onChange: (url: string) => void;
  upload?: (file: File) => Promise<string>;
  previewClassName?: string;
  disabled?: boolean;
}

export function ImageUpload({
  label,
  hint,
  value,
  onChange,
  upload,
  previewClassName = 'h-28 w-full',
  disabled,
}: ImageUploadProps) {
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const preview = resolveImage(value);

  async function handleFile(file?: File | null) {
    if (!file) return;
    setError(null);
    setUploading(true);
    try {
      let url: string;
      if (upload) {
        url = await upload(file);
      } else {
        const urls = await uploadImages([file]);
        url = urls[0] || '';
      }
      if (!url) throw new Error('Upload failed. Try again.');
      onChange(url);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Upload failed. Try again.');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  }

  return (
    <div>
      {label ? <span className={labelCls}>{label}</span> : null}
      <div className="flex items-start gap-3">
        <div className={`overflow-hidden rounded-2xl border border-line bg-cream ${previewClassName}`}>
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={preview} alt="" className="h-full w-full object-cover" />
          ) : (
            <span className="flex h-full w-full items-center justify-center text-xs text-muted">No image</span>
          )}
        </div>
        <div className="flex flex-col gap-2">
          <Button
            type="button"
            variant="outline"
            size="sm"
            loading={uploading}
            disabled={disabled}
            onClick={() => inputRef.current?.click()}
          >
            {!uploading ? <Upload className="h-3.5 w-3.5" /> : null}
            {uploading ? 'Uploading…' : preview ? 'Change photo' : 'Upload photo'}
          </Button>
          {preview ? (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="text-coral"
              disabled={disabled || uploading}
              onClick={() => {
                setError(null);
                onChange('');
              }}
            >
              <X className="h-3.5 w-3.5" /> Remove
            </Button>
          ) : null}
        </div>
      </div>
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : null}
    </div>
  );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
}

export function Select({ label, id, className = '', children, ...rest }: SelectProps) {
  const selectId = id || rest.name;
  return (
    <div>
      {label ? (
        <label htmlFor={selectId} className={labelCls}>
          {label}
        </label>
      ) : null}
      <select id={selectId} className={`${inputCls} ${className}`} {...rest}>
        {children}
      </select>
    </div>
  );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
  label?: string;
  hint?: string;
}

export function Textarea({ label, hint, id, className = '', ...rest }: TextareaProps) {
  const areaId = id || rest.name;
  return (
    <div>
      {label ? (
        <label htmlFor={areaId} className={labelCls}>
          {label}
        </label>
      ) : null}
      <textarea id={areaId} className={`${inputCls} ${className}`} {...rest} />
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function Field({ label, children, hint }: { label: string; children: ReactNode; hint?: string }) {
  return (
    <div>
      <span className={labelCls}>{label}</span>
      {children}
      {hint ? <p className="mt-1 text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function Toggle({
  checked,
  onChange,
  label,
  hint,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  hint?: string;
}) {
  return (
    <button
      type="button"
      onClick={() => onChange(!checked)}
      className="flex w-full items-center justify-between gap-4 rounded-xl border border-line bg-white px-4 py-3 text-left transition hover:bg-cream"
    >
      <span>
        <span className="block text-sm font-bold text-ink">{label}</span>
        {hint ? <span className="mt-0.5 block text-xs text-muted">{hint}</span> : null}
      </span>
      <span
        className={`relative h-6 w-11 shrink-0 rounded-full transition ${
          checked ? 'bg-coral' : 'bg-line'
        }`}
      >
        <span
          className={`absolute top-0.5 h-5 w-5 rounded-full bg-white shadow transition-all ${
            checked ? 'left-[22px]' : 'left-0.5'
          }`}
        />
      </span>
    </button>
  );
}

export function Spinner({ className = 'h-6 w-6' }: { className?: string }) {
  return <Loader2 className={`${className} animate-spin text-coral`} />;
}

export function PageLoader({ label = 'Loading…' }: { label?: string }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-muted">
      <Spinner className="h-8 w-8" />
      <p className="text-sm font-medium">{label}</p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  subtitle,
  action,
}: {
  icon?: ReactNode;
  title: string;
  subtitle?: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-line bg-white/70 px-6 py-12 text-center">
      {icon ? (
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-sand text-coral">
          {icon}
        </div>
      ) : null}
      <h3 className="text-lg font-semibold text-ink">{title}</h3>
      {subtitle ? <p className="mt-1.5 max-w-sm text-sm text-muted">{subtitle}</p> : null}
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}

export function ErrorState({
  message,
  onRetry,
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-3xl border border-red-100 bg-red-50/60 px-6 py-10 text-center">
      <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-red-100 text-red-600">
        <AlertTriangle className="h-6 w-6" />
      </div>
      <p className="max-w-md text-sm font-medium text-red-800">{message}</p>
      {onRetry ? (
        <Button variant="outline" size="sm" className="mt-4" onClick={onRetry}>
          Retry
        </Button>
      ) : null}
    </div>
  );
}

const STATUS_STYLES: Record<string, string> = {
  pending: 'bg-amber-100 text-amber-800 border-amber-200',
  approved: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  active: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  published: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  confirmed: 'bg-emerald-100 text-emerald-800 border-emerald-200',
  completed: 'bg-sky-100 text-sky-800 border-sky-200',
  draft: 'bg-stone-100 text-stone-700 border-stone-200',
  cancelled: 'bg-stone-100 text-stone-600 border-stone-200',
  declined: 'bg-red-100 text-red-800 border-red-200',
  rejected: 'bg-red-100 text-red-800 border-red-200',
  suspended: 'bg-red-100 text-red-800 border-red-200',
  customer: 'bg-sage text-ink border-sagedeep',
  owner: 'bg-amber-100 text-amber-900 border-amber-200',
  admin: 'bg-sky-100 text-sky-900 border-sky-200',
  guest: 'bg-stone-100 text-stone-700 border-stone-200',
};

export function StatusBadge({ status }: { status?: string | null }) {
  const value = (status || 'pending').toLowerCase();
  return (
    <span
      className={`inline-flex shrink-0 items-center rounded-full border px-2.5 py-0.5 text-[11px] font-bold capitalize ${
        STATUS_STYLES[value] || STATUS_STYLES.draft
      }`}
    >
      {value.replace(/_/g, ' ')}
    </span>
  );
}

export function SectionTitle({
  eyebrow,
  title,
  action,
}: {
  eyebrow?: string;
  title: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow ? (
          <p className="mb-2 text-xs font-medium uppercase tracking-[0.12em] text-coral">
            {eyebrow}
          </p>
        ) : null}
        <h2 className="text-2xl font-semibold tracking-tight text-ink sm:text-3xl">{title}</h2>
      </div>
      {action}
    </div>
  );
}

export function Modal({
  open,
  onClose,
  title,
  children,
  maxWidth = 'max-w-lg',
}: {
  open: boolean;
  onClose: () => void;
  title?: string;
  children: ReactNode;
  maxWidth?: string;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-[110] flex items-start justify-center overflow-y-auto bg-black/50 p-4 py-8 sm:py-12"
      onClick={onClose}
    >
      <div
        className={`relative w-full ${maxWidth} rounded-3xl border border-line bg-white shadow-2xl`}
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between gap-4 border-b border-line px-5 py-4">
          <h3 className="text-base font-semibold text-ink">{title}</h3>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-muted hover:bg-cream hover:text-ink"
            aria-label="Close"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="p-5">{children}</div>
      </div>
    </div>
  );
}

export function SmartImage({
  src,
  alt = '',
  className = '',
  icon,
}: {
  src?: string | null;
  alt?: string;
  className?: string;
  icon?: ReactNode;
}) {
  const url = resolveImage(src);
  if (!url) {
    return (
      <div
        className={`flex items-center justify-center bg-sand text-muted ${className}`}
        aria-label={alt}
      >
        {icon || <ImageOff className="h-8 w-8 opacity-60" />}
      </div>
    );
  }
  // eslint-disable-next-line @next/next/no-img-element
  return (
    <img
      src={url}
      alt={alt}
      className={`object-cover ${className}`}
      loading="lazy"
      onError={(e) => {
        const target = e.currentTarget;
        target.style.display = 'none';
        const parent = target.parentElement;
        if (parent) {
          const fallback = parent.querySelector('[data-img-fallback]');
          if (fallback instanceof HTMLElement) fallback.style.display = 'flex';
        }
      }}
    />
  );
}

export function GalleryLightbox({
  photos,
  index,
  onChange,
  onClose,
}: {
  photos: { url: string; caption?: string | null }[];
  index: number;
  onChange: (next: number) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onChange((index + 1) % photos.length);
      if (e.key === 'ArrowLeft') onChange((index - 1 + photos.length) % photos.length);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [index, onChange, onClose, photos.length]);

  if (!photos.length) return null;
  const photo = photos[index] || photos[0];
  const url = resolveImage(photo.url);
  return (
    <div className="fixed inset-0 z-[140] flex flex-col bg-black/90 p-4" onClick={onClose}>
      <div className="flex items-center justify-between text-white">
        <span className="text-sm font-semibold">
          {index + 1} / {photos.length}
        </span>
        <button
          type="button"
          onClick={onClose}
          className="rounded-full bg-white/10 p-2 hover:bg-white/20"
          aria-label="Close gallery"
        >
          <X className="h-5 w-5" />
        </button>
      </div>
      <div className="flex flex-1 items-center justify-center gap-3 py-4" onClick={(e) => e.stopPropagation()}>
        {photos.length > 1 ? (
          <button
            type="button"
            className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            onClick={() => onChange((index - 1 + photos.length) % photos.length)}
            aria-label="Previous photo"
          >
            <ChevronLeft className="h-6 w-6" />
          </button>
        ) : null}
        {url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt={photo.caption || 'Photo'}
            className="max-h-[78vh] max-w-full rounded-2xl object-contain"
          />
        ) : null}
        {photos.length > 1 ? (
          <button
            type="button"
            className="rounded-full bg-white/10 p-2 text-white hover:bg-white/20"
            onClick={() => onChange((index + 1) % photos.length)}
            aria-label="Next photo"
          >
            <ChevronRight className="h-6 w-6" />
          </button>
        ) : null}
      </div>
      {photo.caption ? (
        <p className="text-center text-sm text-white/85">{photo.caption}</p>
      ) : null}
    </div>
  );
}

export function AdminOnlyNotice() {
  return (
    <div className="mx-auto max-w-2xl px-4 py-16">
      <EmptyState
        title="Use the admin panel"
        subtitle="Admin accounts manage the platform in the admin web panel."
        action={
          <a
            href="http://localhost:3000"
            className="inline-flex rounded-full bg-coral px-5 py-2.5 text-sm font-bold text-white hover:bg-coraldark"
          >
            Open admin panel
          </a>
        }
      />
    </div>
  );
}
