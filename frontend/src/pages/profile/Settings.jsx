import React, { useState, useEffect } from "react";
import axios from "axios";

const Settings = () => {
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    const fetchUserData = async () => {
      try {
        setLoading(true);
        const token = localStorage.getItem("token");
        const userId = localStorage.getItem("userId");

        if (!token || !userId) {
          setError("Authentication required");
          return;
        }

        const headers = {
          id: userId,
          authorization: `Bearer ${token}`
        };

        const resp = await axios.get("https://book-store-fullstack-1-0vro.onrender.com/api/v1/get-user-information", { headers });

        if (resp.data.data) {
          setUsername(resp.data.data.username || "");
          setEmail(resp.data.data.email || "");
          setAddress(resp.data.data.address || "");
        }
      } catch (err) {
        console.error("Failed to load user data:", err);
        setError(err.response?.data?.message || err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchUserData();
  }, []);

  const handleUpdate = async () => {
    try {
      setUpdating(true);
      const token = localStorage.getItem("token");
      const userId = localStorage.getItem("userId");

      if (!token || !userId) {
        alert("Authentication required");
        return;
      }

      const headers = {
        id: userId,
        authorization: `Bearer ${token}`
      };

      await axios.put("https://book-store-fullstack-1-0vro.onrender.com/api/v1/update-address", { address }, { headers });
      alert("Address updated successfully!");
    } catch (err) {
      console.error("Error updating address:", err);
      alert(err.response?.data?.message || err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return <div className="p-10 min-h-screen bg-zinc-900 text-white">Loading settings...</div>;
  }

  if (error) {
    return <div className="p-10 min-h-screen bg-zinc-900 text-red-400">Error: {error}</div>;
  }

  return (
    <div className="p-10 min-h-screen bg-zinc-900 text-white">
      <h1 className="text-5xl font-semibold mb-10">Settings</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-10">

        {/* Username */}
        <div>
          <label className="block mb-2 text-lg">Username</label>
          <input
            type="text"
            value={username}
            className="w-full p-3 bg-zinc-800 border border-zinc-600 rounded-md text-white"
            readOnly
          />
        </div>

        {/* Email */}
        <div>
          <label className="block mb-2 text-lg">Email</label>
          <input
            type="email"
            value={email}
            className="w-full p-3 bg-zinc-800 border border-zinc-600 rounded-md text-white"
            readOnly
          />
        </div>
      </div>

      {/* Address */}
      <div className="mt-8">
        <label className="block mb-2 text-lg">Address</label>
        <textarea
          rows="6"
          value={address}
          onChange={(e) => setAddress(e.target.value)}
          className="w-full p-4 bg-zinc-800 border border-zinc-600 rounded-md text-white outline-none"
        ></textarea>
      </div>

      {/* Update button */}
      <button
        onClick={handleUpdate}
        disabled={updating}
        className="mt-6 bg-yellow-500 hover:bg-yellow-400 disabled:bg-yellow-600 disabled:cursor-not-allowed text-black font-semibold px-6 py-2 rounded-md"
      >
        {updating ? "Updating..." : "Update"}
      </button>
    </div>
  );
};

export default Settings;
