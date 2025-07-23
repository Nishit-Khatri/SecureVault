"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Shield, Mail, ArrowLeft } from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useToast } from "@/components/ToastProvider";
import axios from "axios";
import { setLocalStorage } from "../utils/storage";

export default function ForgotPasswordPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const [email, setEmail] = useState("");
  const { showToast } = useToast();

  const handleEmailSubmit = async (e) => {
  e.preventDefault();
  setIsLoading(true);

  if (!email) {
    showToast("Please enter your email address", "warning");
    setIsLoading(false);
    return;
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    showToast("Please enter a valid email address", "error");
    setIsLoading(false);
    return;
  }

  showToast("Verifying email address...", "info");
  
  // Optional delay to simulate loading
  await new Promise(resolve => setTimeout(resolve, 2500));

  try {
    const req = await axios.get(`/api/forgot-password?email=${email}`);

    if (req.status === 200) {
      showToast("Email found! Redirecting to reset password...", "success");
      setLocalStorage("email", email);
      setTimeout(() => {
        router.push("/reset-password");
      }, 700);
    }

  } catch (error) {
    const status = error?.response?.status;

    if (status === 400) {
      const message = error.response?.data?.message;
      if (message?.includes("Google")) {
        showToast("Please reset your password on Google", "error");
        setTimeout(()=>{
          router.push("/")
        },1500)
      } else {
        showToast("Enter a valid email", "error");
      }
    } else if (status === 404) {
      showToast("Email not found", "error");
    } else if (status === 500) {
      showToast("Server error", "error");
    } else {
      showToast("Unexpected error", "error");
    }
  } finally {
    setIsLoading(false);
  }
};


  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900">
      <div className="w-full max-w-screen">
        {/* Back Button */}
        <div className="mb-6">
          <Link href="/signin">
            <Button variant="ghost" className="text-white hover:bg-white/10">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Sign In
            </Button>
          </Link>
        </div>

        {/* Logo and Title */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500 rounded-full mb-4 animate-pulse">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            Forgot Password
          </h1>
          <p className="text-gray-300">
            Enter your email to reset your password
          </p>
        </div>

        {/* Reset Password Card */}
        <Card className="backdrop-blur-lg bg-white/10 border-white/20 shadow-2xl animate-slide-up max-w-md m-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-white flex items-center justify-center">
              <Mail className="w-5 h-5 mr-2 text-blue-400" />
              Reset Password
            </CardTitle>
            <CardDescription className="text-gray-300">
              We'll verify your email and redirect you to create a new password
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleEmailSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-white">
                  Email Address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="Enter your email address"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                className="w-full bg-blue-500 hover:bg-blue-600 transition-all duration-300 transform hover:scale-105"
                disabled={isLoading}
              >
                {isLoading
                  ? "Verifying Email..."
                  : "Continue to Reset Password"}
              </Button>
            </form>

            {/* Help Text */}
            <div className="mt-6 text-center">
              <p className="text-gray-400 text-sm">
                Remember your password?{" "}
                <Link
                  href="/signin"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  Sign in instead
                </Link>
              </p>
            </div>

            {/* Security Note */}
            <div className="mt-6 bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <Shield className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-gray-300">
                  <p className="font-medium text-blue-400 mb-1">
                    Security Note:
                  </p>
                  <p>
                    For your security, we'll verify that this email address is
                    associated with an existing account before allowing you to
                    reset your password.
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
