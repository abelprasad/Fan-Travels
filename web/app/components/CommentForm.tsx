'use client';
import { useState } from 'react';
import { api, fetchMyStats } from '@/lib/api';

const EVENT_NAME = "gamification:updated";

export default function CommentForm({ postId, onAdded }:{ postId: string; onAdded:()=>void }){
  const [body,setBody] = useState('');
  const [loading,setLoading] = useState(false);

  const submit = async (e:React.FormEvent) => {
    e.preventDefault();
    if (!body.trim()) return;

    const snapshot = body;
    setBody('');

    try {
      await api.createComment({
        post_id: Number(postId),
        body: snapshot,
      });

      // Refresh gamification stats so points show right away
      try {
        const fresh = await fetchMyStats();
        window.dispatchEvent(
          new CustomEvent(EVENT_NAME, { detail: fresh })
        );
      } catch (err) {
        console.error("Failed to refresh stats after comment", err);
      }

    } catch {
      setBody(snapshot);
    } finally {
      setLoading(false);
    }
  };

return (
<form onSubmit={submit} className="mt-3 flex gap-2">
<input className="flex-1 rounded-xl border p-2" placeholder="Write a comment..." value={body} onChange={e=>setBody(e.target.value)} />
<button className="rounded-xl bg-black text-white px-4" disabled={loading || !body.trim()}>{loading?'...':'Reply'}</button>
</form>
);
}