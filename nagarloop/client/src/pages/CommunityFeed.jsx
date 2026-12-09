import { useEffect, useState } from "react";
import { ThumbsUp, MessageSquare } from "lucide-react";
import api from "../api/client";
import { useAuth } from "../context/AuthContext";

export default function CommunityFeed() {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [commentText, setCommentText] = useState({});

  const load = () => api.get("/public/community").then((res) => setPosts(res.data.posts || []));
  useEffect(() => { load(); }, []);

  const createPost = async (e) => {
    e.preventDefault();
    await api.post("/public/community", { title, content, locality: user.locality });
    setTitle("");
    setContent("");
    load();
  };

  const votePost = async (id) => {
    await api.post(`/public/community/${id}/vote`);
    load();
  };

  const addComment = async (id) => {
    if (!commentText[id]) return;
    await api.post(`/public/community/${id}/comment`, { text: commentText[id] });
    setCommentText({ ...commentText, [id]: "" });
    load();
  };

  return (
    <div className="max-w-4xl mx-auto px-4 py-8 space-y-6">
      <h2 className="text-2xl font-bold text-emerald-700 dark:text-emerald-400">Neighbourhood Community Feed</h2>

      {user && (
        <form onSubmit={createPost} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
          <input placeholder="Post title..." value={title} onChange={(e) => setTitle(e.target.value)} required className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
          <textarea placeholder="Share a neighbourhood update..." rows={2} value={content} onChange={(e) => setContent(e.target.value)} required className="w-full px-3 py-2 rounded-lg border dark:bg-slate-800 dark:border-slate-700" />
          <button type="submit" className="px-4 py-2 rounded-lg bg-emerald-600 text-white text-sm font-semibold">Publish Update</button>
        </form>
      )}

      <div className="space-y-4">
        {posts.map((p) => (
          <div key={p._id} className="p-5 rounded-2xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-3">
            <div className="flex justify-between text-xs text-slate-500">
              <span>{p.userId?.name} &bull; {p.locality}</span>
              <span>{new Date(p.createdAt).toLocaleDateString()}</span>
            </div>
            <h3 className="font-bold text-lg">{p.title}</h3>
            <p className="text-sm text-slate-600 dark:text-slate-300">{p.content}</p>
            <div className="flex items-center gap-4 text-sm">
              <button onClick={() => votePost(p._id)} className="inline-flex items-center gap-1 text-emerald-600 font-medium">
                <ThumbsUp size={15} /> {p.upvotes?.length || 0}
              </button>
              <span className="inline-flex items-center gap-1 text-slate-500">
                <MessageSquare size={15} /> {p.comments?.length || 0}
              </span>
            </div>
            {p.comments?.length > 0 && (
              <div className="pt-2 border-t border-slate-100 dark:border-slate-800 space-y-1 text-xs">
                {p.comments.map((c, idx) => (
                  <div key={idx}><b>{c.authorName}:</b> {c.text}</div>
                ))}
              </div>
            )}
            {user && (
              <div className="flex gap-2">
                <input
                  placeholder="Write a comment..."
                  value={commentText[p._id] || ""}
                  onChange={(e) => setCommentText({ ...commentText, [p._id]: e.target.value })}
                  className="flex-1 px-3 py-1.5 rounded-lg border text-xs dark:bg-slate-800 dark:border-slate-700"
                />
                <button onClick={() => addComment(p._id)} className="px-3 py-1.5 rounded-lg bg-slate-800 text-white text-xs">Reply</button>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
