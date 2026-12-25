import React, { useState } from "react";
import { useAuth } from "../context/AuthProvider";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { CiMenuBurger } from "react-icons/ci";
import { IoCloseSharp } from "react-icons/io5";
import toast from "react-hot-toast";
import API_BASE from "../config";

const navItems = [
  { label: "My Blogs", icon: "📝", value: "My Blogs" },
  { label: "Create Blog", icon: "✏️", value: "Create Blog" },
  { label: "My Profile", icon: "👤", value: "My Profile" },
];

function Sidebar({ setComponent }) {
  const { profile, setIsAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [show, setShow] = useState(false);
  const [active, setActive] = useState("My Blogs");

  const handleSelect = (value) => {
    setActive(value);
    setComponent(value);
    setShow(false);
  };

  const handleLogout = async (e) => {
    e.preventDefault();
    try {
      const { data } = await axios.get(`${API_BASE}/api/users/logout`, {
        withCredentials: true,
      });
      toast.success(data.message);
      localStorage.removeItem("jwt");
      setIsAuthenticated(false);
      navigate("/login");
    } catch {
      toast.error("Failed to logout");
    }
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Profile */}
      <div className="p-6 border-b border-gray-100">
        <div className="flex items-center gap-3">
          {profile?.user?.photo?.url ? (
            <img
              src={profile.user.photo.url}
              alt={profile?.user?.name}
              className="w-12 h-12 rounded-full object-cover ring-2 ring-indigo-200"
            />
          ) : (
            <div className="w-12 h-12 rounded-full ring-2 ring-indigo-200 bg-indigo-200 flex items-center justify-center text-lg font-bold text-indigo-600">
              {profile?.user?.name?.charAt(0).toUpperCase()}
            </div>
          )}
          <div className="min-w-0">
            <p className="font-bold text-gray-800 truncate">{profile?.user?.name}</p>
            <span className="text-xs text-indigo-500 font-medium capitalize">
              {profile?.user?.role}
            </span>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-4 space-y-1">
        {navItems.map(({ label, icon, value }) => (
          <button
            key={value}
            onClick={() => handleSelect(value)}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-colors duration-200 ${
              active === value
                ? "bg-indigo-600 text-white"
                : "text-gray-600 hover:bg-indigo-50 hover:text-indigo-600"
            }`}
          >
            <span>{icon}</span>
            {label}
          </button>
        ))}
      </nav>

      {/* Bottom actions */}
      <div className="p-4 space-y-2 border-t border-gray-100">
        <button
          onClick={() => navigate("/")}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-gray-600 hover:bg-gray-100 transition-colors duration-200"
        >
          <span>🏠</span> Home
        </button>
        <button
          onClick={handleLogout}
          className="w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium text-red-500 hover:bg-red-50 transition-colors duration-200"
        >
          <span>🚪</span> Logout
        </button>
      </div>
    </div>
  );

  return (
    <>
      {/* Mobile toggle */}
      <button
        className="md:hidden fixed top-4 left-4 z-50 w-10 h-10 bg-white rounded-xl shadow-md flex items-center justify-center"
        onClick={() => setShow(!show)}
      >
        {show ? <IoCloseSharp size={20} /> : <CiMenuBurger size={20} />}
      </button>

      {/* Mobile overlay */}
      {show && (
        <div
          className="md:hidden fixed inset-0 bg-black/30 z-30"
          onClick={() => setShow(false)}
        />
      )}

      {/* Sidebar */}
      <div
        className={`fixed top-0 left-0 h-full w-64 bg-white shadow-lg z-40 transition-transform duration-300 ${
          show ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <SidebarContent />
      </div>
    </>
  );
}

export default Sidebar;
