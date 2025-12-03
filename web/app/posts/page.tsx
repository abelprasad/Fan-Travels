import Link from "next/link";
import { fetchPosts, type Post } from "../../lib/api";
import PostCard from "../components/PostCard";

export default async function PostsPage() {
    let posts: Post[] = [];
    try {
        posts = await fetchPosts();
    } catch (e) {
        console.error("Failed to fetch posts", e);
    }

    return (
        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900 mb-2">Recent Posts</h1>
                <p className="text-gray-600">See what the community is sharing from around the world.</p>
            </div>

            {posts.length === 0 ? (
                <div className="text-center py-12 bg-white rounded-2xl border border-gray-200">
                    <p className="text-gray-500 mb-4">No posts yet.</p>
                    <Link href="/add" className="text-blue-600 hover:text-blue-700 font-medium">
                        Be the first to post →
                    </Link>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {posts.map((post) => (
                        <PostCard key={post.id} post={post} />
                    ))}
                </div>
            )}
        </main>
    );
}
