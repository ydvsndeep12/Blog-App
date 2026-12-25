import React, { useState } from "react";
import axios from "axios";
import toast from "react-hot-toast";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthProvider";
import API_BASE from "../config";

function MyProfile() {
  const { profile, setProfile, setIsAuthenticated } = useAuth();
  const user = profile?.user;
  const navigate = useNavigate();

  const [showEdit, setShowEdit] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const [form, setForm] = useState({ name: "", phone: "", education: "" });
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState("");

  const openEdit = () => {
    setForm({ name: user?.name || "", phone: user?.phone || "", education: user?.education || "" });
    setPhotoFile(null);
    setPhotoPreview("");
    setShowEdit(true);
  };

  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPhotoFile(file);
    const reader = new FileReader();
    reader.onload = () => setPhotoPreview(reader.result);
    reader.readAsDataURL(file);
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    setSaving(true);
    try {
      const formData = new FormData();
      if (form.name.trim()) formData.append("name", form.name.trim());
      if (form.phone.toString().trim()) formData.append("phone", form.phone.toString().trim());
      if (form.education.trim()) formData.append("education", form.education.trim());
      if (photoFile) formData.append("photo", photoFile);

      const { data } = await axios.put(`${API_BASE}/api/users/update-profile`, formData, {
        withCredentials: true,
        headers: { "Content-Type": "multipart/form-data" },
      });
      setProfile({ user: data.user });
      toast.success(data.message);
      setShowEdit(false);
    } catch (err) {
      toast.error(err.response?.data?.message || "Update failed");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    setDeleting(true);
    try {
      const { data } = await axios.delete(`${API_BASE}/api/users/delete-profile`, {
        withCredentials: true,
      });
      toast.success(data.message);
      localStorage.removeItem("jwt");
      setIsAuthenticated(false);
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Delete failed");
    } finally {
      setDeleting(false);
    }
  };

  const infoRows = [
    { icon: "✉️", label: "Email", value: user?.email },
    { icon: "📞", label: "Phone", value: user?.phone },
    { icon: "🎓", label: "Education", value: user?.education },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex items-start justify-center p-4 pt-16 md:pt-8">
      <div className="bg-white rounded-3xl shadow-lg overflow-hidden w-full max-w-md">
        {/* Cover */}
        <div className="h-28 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

        {/* Avatar + Info */}
        <div className="flex flex-col items-center -mt-12 px-6 pb-8">
          {user?.photo?.url ? (
            <img
              src={user.photo.url}
              alt={user.name}
              className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-md"
            />
          ) : (
            <div className="w-24 h-24 rounded-full border-4 border-white shadow-md bg-indigo-200 flex items-center justify-center text-3xl font-bold text-indigo-600">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
          )}

          <h2 className="mt-4 text-xl font-bold text-gray-800">{user?.name}</h2>
          <span className="text-xs font-semibold capitalize bg-indigo-50 text-indigo-600 px-3 py-1 rounded-full mt-1">
            {user?.role}
          </span>

          {/* Info rows */}
          <div className="w-full mt-6 space-y-3">
            {infoRows.map(({ icon, label, value }) => (
              <div key={label} className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                <span className="text-lg shrink-0">{icon}</span>
                <div className="min-w-0">
                  <p className="text-xs text-gray-400">{label}</p>
                  <p className="text-sm text-gray-700 font-medium truncate">{value || "—"}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Action buttons */}
          <div className="w-full mt-6 flex gap-3">
            <button
              onClick={openEdit}
              className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors duration-200"
            >
              ✏️ Edit Profile
            </button>
            <button
              onClick={() => setShowDeleteConfirm(true)}
              className="flex-1 py-2.5 rounded-xl bg-red-50 hover:bg-red-500 text-red-500 hover:text-white text-sm font-semibold transition-colors duration-200"
            >
              🗑️ Delete Account
            </button>
          </div>
        </div>
      </div>

      {/* Edit Modal */}
      {showEdit && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-md max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between p-5 border-b border-gray-100">
              <h3 className="text-lg font-bold text-gray-800">Edit Profile</h3>
              <button
                onClick={() => setShowEdit(false)}
                className="w-8 h-8 flex items-center justify-center rounded-full hover:bg-gray-100 text-gray-500 text-xl"
              >
                ×
              </button>
            </div>

            <form onSubmit={handleUpdate} className="p-5 space-y-4">
              {/* Photo */}
              <div className="flex flex-col items-center gap-3">
                {photoPreview || user?.photo?.url ? (
                  <img
                    src={photoPreview || user.photo.url}
                    alt="preview"
                    className="w-20 h-20 rounded-full object-cover ring-2 ring-indigo-200"
                  />
                ) : (
                  <div className="w-20 h-20 rounded-full bg-indigo-200 flex items-center justify-center text-2xl font-bold text-indigo-600">
                    {user?.name?.charAt(0).toUpperCase()}
                  </div>
                )}
                <label className="cursor-pointer text-sm text-indigo-600 font-medium hover:underline">
                  Change Photo
                  <input type="file" accept="image/*" onChange={handlePhotoChange} className="hidden" />
                </label>
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Name</label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Phone</label>
                <input
                  type="text"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>

              <div className="space-y-1">
                <label className="text-sm font-medium text-gray-700">Education</label>
                <input
                  type="text"
                  value={form.education}
                  onChange={(e) => setForm({ ...form, education: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-300"
                />
              </div>

              <div className="flex gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setShowEdit(false)}
                  className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-semibold transition-colors disabled:opacity-60"
                >
                  {saving ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirm Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-xl w-full max-w-sm p-6 text-center">
            <div className="text-5xl mb-4">⚠️</div>
            <h3 className="text-lg font-bold text-gray-800 mb-2">Delete Account?</h3>
            <p className="text-sm text-gray-500 mb-6">
              This will permanently delete your account and all associated data. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-gray-300 text-gray-600 text-sm font-semibold hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                onClick={handleDelete}
                disabled={deleting}
                className="flex-1 py-2.5 rounded-xl bg-red-500 hover:bg-red-600 text-white text-sm font-semibold transition-colors disabled:opacity-60"
              >
                {deleting ? "Deleting..." : "Yes, Delete"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default MyProfile;
