'use client';
import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import { Post } from '@/lib/types';
import CommentList from '@/components/CommentList';
import CommentForm from '@/components/CommentForm';

export default function PostPage({ params }:{ params:{ id: string }}){
const [post,setPost] = useState<Post|null>(null);
const [err,setErr] = useState<string|null>(null);
const [loading,setLoading] = useState(true);

const load = async () => {
try { setLoading(true); setErr(null); setPost(await api.getPost(params.id)); }
catch(e:any){ setErr(e.message||'Failed'); }
finally{ setLoading(false); }
};

useEffect(()=>{ load(); },[params.id]);

if(loading) return <div className="p-4">Loading…</div>;
if(err || !post) return <div className="p-4 text-red-600">{err||'Not found'}</div>;

return (
<div className="mx-auto max-w-3xl p-4">
<article className="rounded-2xl border p-5 shadow-sm">
<h1 className="text-2xl font-bold">{post.title}</h1>
<div className="mt-2 text-sm text-gray-500">{new Date(post.created_at).toLocaleString()}</div>
<p className="mt-4 leading-7 whitespace-pre-wrap">{post.body}</p>
</article>

<section className="mt-6">
<h3 className="text-lg font-semibold">Discussion</h3>
<CommentForm postId={post.id} onAdded={()=>{ /* reload comments below */ const el = document.getElementById('comments'); el?.dispatchEvent(new CustomEvent('refresh-comments')); }}/>
<div id="comments">
<RefreshableComments postId={post.id} />
</div>
</section>
</div>
);
}

function RefreshableComments({ postId }:{ postId:string }){
const [tick,setTick]=useState(0);
useEffect(()=>{
const el = document.getElementById('comments');
const handler = ()=>setTick(x=>x+1);
el?.addEventListener('refresh-comments', handler as EventListener);
return ()=> el?.removeEventListener('refresh-comments', handler as EventListener);
},[]);
return <CommentList key={tick} postId={postId} />;
}