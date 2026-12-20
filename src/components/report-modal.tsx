'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Flag } from 'lucide-react';
import { apiPost } from '@/lib/api';
import { errorMessage } from '@/lib/format';
import { useAuth, useI18n, useUi } from '@/components/providers';
import { Button, Modal, Textarea, Input } from '@/components/ui';

export function ReportModal({
  open,
  onClose,
  entityType,
  entityId,
}: {
  open: boolean;
  onClose: () => void;
  entityType: 'restaurant' | 'event';
  entityId?: string;
}) {
  const { t } = useI18n();
  const { isLoggedIn } = useAuth();
  const { toast } = useUi();
  const router = useRouter();
  const [reason, setReason] = useState('');
  const [details, setDetails] = useState('');
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    if (reason.trim().length < 3) {
      toast('error', t('report.reasonError'));
      return;
    }
    if (!isLoggedIn) {
      toast('info', t('guest.signInToContinue'));
      onClose();
      router.push('/login');
      return;
    }
    setBusy(true);
    try {
      await apiPost('/reports', {
        entityType,
        entityId,
        reason: reason.trim(),
        description: details.trim() || undefined,
      });
      toast('success', t('report.success'));
      setReason('');
      setDetails('');
      onClose();
    } catch (err) {
      toast('error', errorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal open={open} onClose={onClose} title={t('report.title', { type: entityType === 'restaurant' ? t('report.restaurant') : t('report.event') })}>
      <div className="grid gap-4">
        <Input
          label={t('report.reason')}
          placeholder={t('report.reasonHint')}
          value={reason}
          onChange={(e) => setReason(e.target.value)}
        />
        <Textarea
          label={t('report.details')}
          rows={3}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
        />
        <div className="flex justify-end gap-2">
          <Button variant="ghost" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button loading={busy} onClick={submit}>
            <Flag className="h-4 w-4" /> {t('report.submit')}
          </Button>
        </div>
      </div>
    </Modal>
  );
}
