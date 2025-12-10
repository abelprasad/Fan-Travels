"use client";

import { useState } from "react";
import Link from "next/link";
import { type Post, type PostComment, fetchComments, createComment, API_BASE } from "../../lib/api";
import { useAuth } from "../../lib/auth-context";

export default function PostCard({ post }: { post: Post }) {
    const { user } = useAuth();
    const [comments, setComments] = useState<PostComment[]>([]);
    const [showComments, setShowComments] = useState(false);
    const [loadingComments, setLoadingComments] = useState(false);
    const [newComment, setNewComment] = useState("");
    const [submitting, setSubmitting] = useState(false);

    const handleToggleComments = async () => {
        if (!showComments && comments.length === 0) {
            setLoadingComments(true);
            try {
                const fetched = await fetchComments(post.id);
                setComments(fetched);
            } catch (err) {
                console.error("Failed to load comments", err);
            } finally {
                setLoadingComments(false);
            }
        }
        setShowComments(!showComments);
    };

    const handleSubmitComment = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!newComment.trim()) return;

        setSubmitting(true);
        try {
            const created = await createComment({
                post_id: post.id,
                body: newComment,
            });
            setComments([created, ...comments]);
            setNewComment("");
        } catch (err) {
            console.error("Failed to post comment", err);
            alert("Failed to post comment");
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden hover:shadow-lg transition-shadow">
            {post.photos.length > 0 && (
                <div className="aspect-video bg-gray-100 relative">
                    <img
                        src={`${API_BASE}${post.photos[0].file_key}`}
                        alt="Post"
                        className="w-full h-full object-cover"
                        onError={(e) => {
                            console.error('Failed to load image:', `${API_BASE}${post.photos[0].file_key}`);
                            e.currentTarget.style.display = 'none';
                        }}
                    />
                </div>
            )}
            <div className="p-5">
                <div className="flex items-center gap-2 mb-3">
                    <span className="text-sm font-medium text-gray-900">
                        {(post as any).user?.username ?? 'Anonymous'}
                    </span>
                    <span className="text-gray-400 text-sm">•</span>
                    <Link
                        href={`/sites/${post.site.id}`}
                        className="text-sm font-medium text-blue-600 hover:underline"
                    >
                        📍 {post.site.name}
                    </Link>
                    <span className="text-gray-400 text-sm">•</span>
                    <span className="text-sm text-gray-500">
                        {new Date(post.created_at).toLocaleDateString()}
                    </span>
                </div>
                {post.caption && (
                    <p className="text-gray-800 mb-4 line-clamp-3">{post.caption}</p>
                )}

                <div className="flex items-center justify-between border-t border-gray-100 pt-4 mt-4">
                    <Link
                        href={`/sites/${post.site.id}`}
                        className="text-sm font-medium text-gray-900 hover:text-blue-600"
                    >
                        View Site →
                    </Link>
                    <button
                        onClick={handleToggleComments}
                        className="text-sm text-gray-500 hover:text-blue-600 flex items-center gap-1"
                    >
                        💬 {showComments ? "Hide Comments" : "Comments"}
                    </button>
                </div>

                {showComments && (
                    <div className="mt-4 pt-4 border-t border-gray-100 animate-in fade-in slide-in-from-top-2">
                        <h3 className="text-sm font-semibold text-gray-900 mb-3">Comments</h3>

                        {/* Comment List */}
                        <div className="space-y-3 mb-4 max-h-60 overflow-y-auto">
                            {loadingComments ? (
                                <div className="text-center text-gray-400 text-sm py-2">Loading...</div>
                            ) : comments.length === 0 ? (
                                <div className="text-center text-gray-400 text-sm py-2">No comments yet.</div>
                            ) : (
                                comments.map(c => (
                                    <div key={c.id} className="bg-gray-50 p-3 rounded-lg text-sm">
                                        <div className="flex justify-between items-baseline mb-1">
                                            <span className="font-medium text-gray-900">{c.user.username}</span>
                                            <span className="text-xs text-gray-400">{new Date(c.created_at).toLocaleDateString()}</span>
                                        </div>
                                        <p className="text-gray-700">{c.body}</p>
                                    </div>
                                ))
                            )}
                        </div>

                        {/* Add Comment Form */}
                        {user ? (
                            <form onSubmit={handleSubmitComment} className="flex gap-2">
                                <input
                                    type="text"
                                    value={newComment}
                                    onChange={(e) => setNewComment(e.target.value)}
                                    placeholder="Write a comment..."
                                    className="flex-1 px-3 py-2 rounded-lg border border-gray-300 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                                    disabled={submitting}
                                />
                                <button
                                    type="submit"
                                    disabled={submitting || !newComment.trim()}
                                    className="px-4 py-2 bg-blue-600 text-white rounded-lg text-sm font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                                >
                                    {submitting ? "..." : "Post"}
                                </button>
                            </form>
                        ) : (
                            <div className="text-center text-gray-500 text-sm py-2">
                                Please log in to comment
                            </div>
                        )}
                    </div>
                )}
            </div>
        </div>
    );
}