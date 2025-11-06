'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function CommentForm({ postId, onAdded }:{ postId: string; onAdded:()=>void }){
const [body,setBody] = useState('');
const [loading,setLoading] = useState(false);

const submit = async (e:React.FormEvent) => {
e.preventDefault();
if(!body.trim()) return;
// optimistic clear
const snapshot = body; setBody('');
try { setLoading(true); await api.createComment(postId, snapshot); onAdded(); }
catch { setBody(snapshot); }
finally { setLoading(false); }
};

return (
<form onSubmit={submit} className="mt-3 flex gap-2">
<input className="flex-1 rounded-xl border p-2" placeholder="Write a comment..." value={body} onChange={e=>setBody(e.target.value)} />
<button className="rounded-xl bg-black text-white px-4" disabled={loading || !body.trim()}>{loading?'...':'Reply'}</button>
</form>
);
}