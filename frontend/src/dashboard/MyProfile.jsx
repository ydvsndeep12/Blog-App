import React from "react";
import { useAuth } from "../context/AuthProvider";

function MyProfile() {
  const { profile } = useAuth();
  const user = profile?.user;

  const infoRows = [
    { icon: "✉️", value: user?.email },
    { icon: "📞", value: user?.phone },
    { icon: "🎓", value: user?.education },
  ];

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center p-6 pt-16 md:pt-6">
      <div className="bg-white rounded-3xl shadow-lg overflow-hidden w-full max-w-sm">
        {/* Cover */}
        <div className="h-28 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500" />

        {/* Avatar */}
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
            {infoRows.map(({ icon, value }, i) => (
              <div key={i} className="flex items-center gap-3 bg-gray-50 rounded-xl px-4 py-3">
                <span className="text-lg shrink-0">{icon}</span>
                <p className="text-sm text-gray-600 truncate">{value || "—"}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

export default MyProfile;
