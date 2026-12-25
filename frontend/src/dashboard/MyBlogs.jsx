import axios from "axios";
import React, { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { Link } from "react-router-dom";
import API_BASE from "../config";
import { useAuth } from "../context/AuthProvider";

function MyBlogs() {
  const { fetchBlogs } = useAuth();
  const [myBlogs, setMyBlogs] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get(`${API_BASE}/api/blogs/my-blog`, { withCredentials: true })
      .then(({ data }) => setMyBlogs(data))
      .catch(() => toast.error("Failed to load blogs"))
      .finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this blog?")) return;
    try {
      const { data } = await axios.delete(`${API_BASE}/api/blogs/delete/${id}`, {
        withCredentials: true,
      });
      toast.success(data.message || "Blog deleted successfully");
      setMyBlogs((prev) => prev.filter((blog) => blog._id !== id));
      await fetchBlogs();
    } catch {
      toast.error("Failed to delete blog");
    }
  };

  if (loading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6 p-6 pt-16 md:pt-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="bg-white rounded-2xl overflow-hidden shadow-sm animate-pulse">
            <div className="h-48 bg-gray-200" />
            <div className="p-4 space-y-2">
              <div className="h-3 w-16 bg-gray-200 rounded" />
              <div className="h-4 w-3/4 bg-gray-200 rounded" />
            </div>
          </div>
        ))}
      </div>
    );
  }

  return (
    <div className="p-6 pt-16 md:pt-6">
      <h2 className="text-2xl font-bold text-gray-800 mb-6">My Blogs</h2>

      {myBlogs.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
          {myBlogs.map((blog) => (
            <div
              key={blog._id}
              className="group bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 flex flex-col"
            >
              {/* Image */}
              <div className="relative overflow-hidden h-48">
                <img
                  src={blog.blogImage?.url}
                  alt={blog.title}
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <span className="absolute top-3 left-3 bg-indigo-600 text-white text-xs font-bold px-2 py-1 rounded-full">
                  {blog.category}
                </span>
              </div>

              {/* Content */}
              <div className="p-4 flex flex-col flex-1">
                <h4 className="text-base font-bold text-gray-800 line-clamp-2 mb-4 flex-1">
                  {blog.title}
                </h4>
                <div className="flex gap-2">
                  <Link
                    to={`/blog/update/${blog._id}`}
                    className="flex-1 text-center text-sm font-semibold py-2 rounded-xl bg-indigo-50 text-indigo-600 hover:bg-indigo-600 hover:text-white transition-colors duration-200"
                  >
                    Edit
                  </Link>
                  <button
                    onClick={() => handleDelete(blog._id)}
                    className="flex-1 text-sm font-semibold py-2 rounded-xl bg-red-50 text-red-500 hover:bg-red-500 hover:text-white transition-colors duration-200"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-24 text-gray-400">
          <span className="text-5xl mb-4">📝</span>
          <p className="text-lg font-medium">No blogs yet</p>
          <p className="text-sm mt-1">Create your first blog to see it here</p>
        </div>
      )}
    </div>
  );
}

export default MyBlogs;
