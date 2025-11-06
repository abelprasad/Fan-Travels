'use client';
import { useState } from 'react';
import { api } from '@/lib/api';

export default function NewPostDialog({ fandomId, onCreated }:{ fandomId: string; onCreated:(id:string)=>void }){
const [open,setOpen] = useState(false);
const [title,setTitle] = useState('');
const [body,setBody] = useState('');
const [loading,setLoading] = useState(false);
const [err,setErr] = useState<string|null>(null);

const create = async () => {
try{
setLoading(true); setErr(null);
const post = await api.createPost({ fandom_id: fandomId, title, body });
setOpen(false); setTitle(''); setBody('');
onCreated(post.id);
}catch(e:any){ setErr(e.message || 'Failed'); }
finally{ setLoading(false); }
}

return (
<div>
{open ? (
<div className="fixed inset-0 bg-black/40 flex items-center justify-center p-4 z-50">
<div className="w-full max-w-lg rounded-2xl bg-white p-4">
<h4 className="text-lg font-semibold">New Post</h4>
<input className="mt-3 w-full rounded-lg border p-2" placeholder="Title" value={title} onChange={e=>setTitle(e.target.value)} />
<textarea className="mt-2 w-full rounded-lg border p-2 h-36" placeholder="Share something..." value={body} onChange={e=>setBody(e.target.value)} />
{err && <p className="text-sm text-red-600 mt-1">{err}</p>}
<div className="mt-3 flex justify-end gap-2">
<button className="rounded-xl border px-3 py-1.5" onClick={()=>setOpen(false)} disabled={loading}>Cancel</button>
<button className="rounded-xl bg-black text-white px-3 py-1.5" onClick={create} disabled={loading||!title||!body}>{loading?'Posting...':'Post'}</button>
</div>
</div>
</div>
) : null}
<button className="rounded-2xl bg-black text-white px-4 py-2" onClick={()=>setOpen(true)}>Create Post</button>
</div>
);
}