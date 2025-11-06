'use client';
import Image from 'next/image';
import { Fandom } from '@/lib/types';

export default function FandomHeader({ fandom }: { fandom: Fandom }) {
return (
<div className="relative w-full overflow-hidden rounded-2xl shadow">
{fandom.cover_image_url ? (
<div className="h-52 w-full relative">
<Image src={fandom.cover_image_url} alt={fandom.name} fill className="object-cover" />
</div>
) : (
<div className="h-40 bg-gray-200" />
)}
<div className="p-4">
<h1 className="text-2xl font-semibold">{fandom.name}</h1>
{fandom.description && <p className="text-sm text-gray-600 mt-1">{fandom.description}</p>}
</div>
</div>
);
}