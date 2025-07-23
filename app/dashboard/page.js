"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Dashboard from "@/components/dashboard";
import axios from "axios";
import { signOut } from "next-auth/react";
import { useToast } from "@/components/ToastProvider";
import { getLocalStorage } from "../utils/storage";
export default function DashboardPage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const { showToast } = useToast();

  const userDetails = async () => {
  try {
    const email = getLocalStorage("email");
    if (!email) {
      setIsLoading(false);
      return;
    }

    const res = await axios.get(`/api/userDetails?email=${email}`);

    if (res.data?.userName && res.data?.userEmail) {
      setUser({
        name: res.data.userName,
        email: res.data.userEmail,
      });
    }
  } catch (error) {
    showToast("Failed to load user info", "error");
    console.error(error);
  }
};

useEffect(() => {
  const fetchData = async () => {
    await userDetails();
    setIsLoading(false);
  };
  fetchData();
}, []); // Run only once when component mounts


  const handleLogout = () => {
    setTimeout(() => {
      signOut({ callbackUrl: "/" });
    }, 1500);
  };

  const handleUserUpdate = (updatedUserData) => {
    setUser(updatedUserData);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4" />
          <p className="text-white">Loading your secure vault...</p>
        </div>
      </div>
    );
  }
  

  return (
    <div>
      <Dashboard
        user={user}
        onLogout={handleLogout}
        onUserUpdate={handleUserUpdate}
      />
    </div>
  );
}
