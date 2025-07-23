"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProfileView from "../../components/profile-view";
import { Shield, LogOut } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import axios from "axios";
import { useToast } from "@/components/ToastProvider";


export default function ProfilePage() {
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
 const {showToast} = useToast()

  useEffect(() => {
  const userDetails = async () => {
    if (typeof window === "undefined") return; // ✅ prevent server execution

    try {
      const email = localStorage.getItem("email");
      if (!email) {
        showToast("No user found in local storage", "error");
        setIsLoading(false);
        return;
      }

      const res = await axios.get(`/api/userDetails?email=${email}`);
      setUser({
        name: res.data.userName,
        email: res.data.userEmail,
      });
    } catch (error) {
      console.error("Failed to fetch user details:", error);
      showToast("Failed to load user info", "error");
    } finally {
      setIsLoading(false);
    }
  };

  userDetails();
}, []);
 // run once on mount


  const handleLogout = () => {
    showToast("Signing you out...", "info");
    setTimeout(() => {
      showToast("Successfully signed out! See you soon! 👋", "success");
      setTimeout(() => router.push("/"), 500);
    }, 1000);
  };

  const handleUserUpdate = (updatedUserData) => {
    setUser(updatedUserData);
  };
  

  const handleBack = () => {
    router.push("/dashboard");
  };

  const saved = localStorage.getItem("saved");
  const savedStats = JSON.parse(saved);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-900 flex items-center justify-center">
        
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-500 mx-auto mb-4"></div>
          <p className="text-white">Loading your profile...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    return null;
  }

  return (
    <div className="min-h-screen bg-slate-900">
     

      {/* Navbar */}
      <nav className="bg-white/10 backdrop-blur-lg border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-500 rounded-lg">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">SecureVault</h1>
            </div>

            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full hover:bg-white/10 transition-all duration-300"
                >
                  <Avatar className="h-10 w-10 ring-2 ring-white/20">
                    <AvatarImage
                      src={user.avatar || "/placeholder.svg"}
                      alt={user.name}
                    />
                    <AvatarFallback className="bg-blue-500 text-white">
                      {user.name
                        .split(" ")
                        .map((n) => n[0])
                        .join("")}
                    </AvatarFallback>
                  </Avatar>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent
                className="w-56 bg-white/10 backdrop-blur-lg border-white/20"
                align="end"
              >
                <DropdownMenuLabel className="text-white">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium">{user.name}</p>
                    <p className="text-xs text-gray-300">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator className="bg-white/20" />
                <DropdownMenuItem
                  className="text-white hover:bg-white/10 cursor-pointer"
                  onClick={() => router.push("/dashboard")}
                >
                  <Shield className="mr-2 h-4 w-4" />
                  Dashboard
                </DropdownMenuItem>
                <DropdownMenuSeparator className="bg-white/20" />
                <DropdownMenuItem
                  className="text-red-400 hover:bg-red-500/10 cursor-pointer"
                  onClick={handleLogout}
                >
                  <LogOut className="mr-2 h-4 w-4" />
                  Logout
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </nav>

      <ProfileView
        user={user}
        onBack={handleBack}
        onUserUpdate={handleUserUpdate}
        showToast={showToast}
        passwordStats={{
          strong: savedStats.strong,
          medium: savedStats.medium,
          weak: savedStats.weak,
        }}
        totalPasswords={savedStats.strong + savedStats.medium + savedStats.weak}
      />
    </div>
  );
}
