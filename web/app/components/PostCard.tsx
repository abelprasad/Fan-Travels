'use client';
import Link from 'next/link';
import { Post } from '@/lib/types';

export default function PostCard({ post }: { post: Post }) {
return (
<article className="rounded-2xl border p-4 shadow-sm hover:shadow-md transition">
<Link href={`/posts/${post.id}`} className="block">
<h3 className="text-lg font-semibold line-clamp-1">{post.title}</h3>
<p className="mt-2 text-sm text-gray-700 line-clamp-3">{post.body}</p>
<div className="mt-3 flex items-center gap-4 text-xs text-gray-500">
<span>{new Date(post.created_at).toLocaleString()}</span>
<span>💬 {post.comment_count ?? 0}</span>
<span>❤️ {post.like_count ?? 0}</span>
</div>
</Link>
</article>
);
}