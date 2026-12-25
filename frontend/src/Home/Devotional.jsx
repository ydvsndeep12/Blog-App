import React from "react";
import { useAuth } from "../context/AuthProvider";
import { Link } from "react-router-dom";

function Devotional() {
  const { blogs } = useAuth();
  const devotionalBlogs = blogs?.filter((blog) => blog.category === "Devotion");

  const CardSmall = ({ blog }) => (
    <Link
      to={`/blog/${blog._id}`}
      className="group relative rounded-2xl overflow-hidden shadow-md h-64 block"
    >
      <img
        src={blog.blogImage?.url}
        alt={blog.title}
        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/70 to-transparent" />
      <div className="absolute bottom-0 left-0 right-0 p-4">
        <span className="inline-block bg-pink-500 text-white text-xs font-bold px-2 py-1 rounded-full mb-1">
          Devotion
        </span>
        <h4 className="text-white text-sm font-bold line-clamp-2 group-hover:text-yellow-300 transition-colors duration-200">
          {blog.title}
        </h4>
      </div>
    </Link>
  );

  return (
    <div className="relative py-16 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50" />
      <div className="absolute top-0 right-0 w-96 h-96 bg-pink-200/30 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
      <div className="absolute bottom-0 left-0 w-72 h-72 bg-orange-200/30 rounded-full blur-3xl translate-y-1/2 -translate-x-1/2" />

      <div className="relative container mx-auto px-4">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-orange-400 to-pink-500 flex items-center justify-center text-xl shadow-md">
              🕉️
            </div>
            <div>
              <h2 className="text-3xl font-extrabold text-gray-900">Devotional</h2>
              <p className="text-gray-500 text-sm">Spiritual stories & sacred wisdom</p>
            </div>
          </div>
          <Link to="/blogs" className="text-sm text-pink-600 font-semibold hover:underline">
            See all →
          </Link>
        </div>

        {/* Grid */}
        {devotionalBlogs && devotionalBlogs.length > 0 ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {devotionalBlogs.slice(0, 6).map((blog, i) => (
              <CardSmall key={i} blog={blog} />
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[...Array(3)].map((_, i) => (
              <div key={i} className="bg-orange-100 rounded-2xl h-64 animate-pulse" />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

export default Devotional;
