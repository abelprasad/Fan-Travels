'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Comment } from '@/lib/types';

export default function CommentList({ postId }:{ postId: string }){
  const [comments,setComments] = useState<Comment[]>([]);
  const [loading,setLoading] = useState(true);
  const [err,setErr] = useState<string|null>(null);

  const load = async () => {
    try {
      setLoading(true);
      setErr(null);
      setComments(await api.getComments(postId)); // ✅ now exists & returns Comment[]
    }
    catch(e:any){ setErr(e.message||'Failed'); }
    finally { setLoading(false); }
  };

  useEffect(()=>{ load(); },[postId]);

  if(loading) return <p className="text-sm text-gray-500">Loading comments…</p>;
  if(err) return <p className="text-sm text-red-600">{err}</p>;

  return (
    <ul className="mt-2 space-y-3">
      {comments.length === 0 && <li className="text-sm text-gray-500">Be the first to comment.</li>}
      {comments.map(c => (
        <li key={c.id} className="rounded-xl border p-3">
          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span>{(c as any).user?.username ?? c.author?.name ?? 'Anonymous'}</span>
            <span>•</span>
            <span>{new Date(c.created_at).toLocaleString()}</span>
          </div>
          <p className="mt-1 text-sm">{c.body}</p>
        </li>
      ))}
    </ul>
  );
}
