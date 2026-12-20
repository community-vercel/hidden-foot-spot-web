'use client';

import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { useI18n } from '@/components/providers';
import { AuthGuard } from '@/components/guards';
import { RestaurantForm } from '@/components/restaurant-form';

function NewRestaurant() {
  const { t } = useI18n();
  const router = useRouter();
  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6">
      <Link
        href="/owner"
        className="inline-flex items-center gap-1.5 text-sm font-bold text-ink hover:text-coral"
      >
        <ArrowLeft className="h-4 w-4" /> {t('owner.myRestaurants')}
      </Link>
      <h1 className="mt-3 text-3xl font-black tracking-tight text-ink">
        {t('owner.newRestaurant')}
      </h1>
      <div className="mt-6 rounded-3xl border border-line bg-white p-5 shadow-sm sm:p-6">
        <RestaurantForm
          onSaved={(saved) => {
            router.push(`/owner/restaurants/${saved.id}`);
          }}
          onCancel={() => router.push('/owner')}
        />
      </div>
    </div>
  );
}

export default function NewRestaurantPage() {
  return (
    <AuthGuard role="owner">
      <NewRestaurant />
    </AuthGuard>
  );
}
