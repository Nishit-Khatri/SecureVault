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
import {
  Shield,
  Lock,
  Eye,
  EyeOff,
  ArrowLeft,
  CheckCircle,
} from "lucide-react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useToast } from "@/components/ToastProvider";
import axios from "axios"; 
import { getLocalStorage,removeLocalStorage } from "../utils/storage";

export default function ResetPasswordPage() {
  const router = useRouter();
  const email = getLocalStorage("email")

  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);
  const [formData, setFormData] = useState({
    password: "",
    confirmPassword: "",
  });
  const { showToast } = useToast();

  // Redirect if no email parameter
  useEffect(() => {
    console.log(email)
    if (!email) {
      showToast("Invalid reset link. Please try again.", "error");
      setTimeout(() => {
        router.push("/forgot-password");
      }, 2000);
    }
  }, [router]);

  // Password strength checker
  const checkPasswordStrength = (password) => {
    let score = 0;
    if (password.length >= 8) score++;
    if (/[a-z]/.test(password)) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;
    return score >= 4 ? "strong" : score >= 2 ? "medium" : "weak";
  };

  const getPasswordStrengthColor = (strength) => {
    switch (strength) {
      case "strong":
        return "bg-emerald-400";
      case "medium":
        return "bg-amber-400";
      default:
        return "bg-red-400";
    }
  };
  const validatePasswordRequirements = (password) => {
  return {
    length: password.length >= 8,
    upper: /[A-Z]/.test(password),
    lower: /[a-z]/.test(password),
    number: /[0-9]/.test(password),
    special: /[^A-Za-z0-9]/.test(password),
  };
};


  const handleSubmit = async (e) => {
  e.preventDefault();
  setIsLoading(true);
  const requirements = validatePasswordRequirements(formData.password);
const allValid = Object.values(requirements).every((val) => val);
if (!allValid) {
  const failed = Object.entries(requirements)
    .filter(([, val]) => !val)
    .map(([key]) => {
      switch (key) {
        case "length": return "at least 8 characters";
        case "upper": return "one uppercase letter";
        case "lower": return "one lowercase letter";
        case "number": return "one number";
        case "special": return "one special character";
        default: return "";
      }
    });
    
  showToast(`Please add: ${failed.join(", ")}`, "warning");
  setIsLoading(false);
  return;
}


  if (!formData.password || !formData.confirmPassword) {
    showToast("Please fill in all fields", "warning");
    setIsLoading(false);
    return;
  }

  if (formData.password !== formData.confirmPassword) {
    showToast("Passwords do not match", "error");
    setIsLoading(false);
    return;
  }

  if (formData.password.length < 8) {
    showToast("Password must be at least 8 characters long", "warning");
    setIsLoading(false);
    return;
  }

  const strength = checkPasswordStrength(formData.password);
  if (strength === "weak") {
    showToast("Please choose a stronger password", "warning");
    setIsLoading(false);
    return;
  }

  showToast("Updating your password...", "info");

  await new Promise((resolve) => setTimeout(resolve, 2000));

  try {
    const req = await axios.post("/api/reset-password", {
      email,
      password: formData.password,
    });

    if (req.status === 200) {
      setIsSuccess(true);
      showToast("Password updated successfully! 🎉", "success");
      removeLocalStorage("email");
    }
  } catch (error) {
    const status = error?.response?.status;
    const message = error?.response?.data?.message;

    if (status === 400) {
      if (message?.includes("old")) {
        showToast("Your old password and reset password cannot be the same", "error");
      } else {
        showToast("All fields are required", "error");
      }
    } else if (status === 500) {
      showToast("Server error", "error");
    } else {
      showToast("Something went wrong", "error");
    }
  } finally {
    setIsLoading(false);
  }
};


  const handleSignIn = () => {
    showToast("Redirecting to sign in...", "info");
    setTimeout(() => {
      router.push("/signin");
    }, 500);
  };
 

  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-slate-900">
      

      <div className="w-full max-w-screen">
        {/* Back Button */}
        {!isSuccess && (
          <div className="mb-6">
            <Link href="/forgot-password">
              <Button variant="ghost" className="text-white hover:bg-white/10">
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back
              </Button>
            </Link>
          </div>
        )}

        {/* Logo and Title */}
        <div className="text-center mb-8 animate-fade-in">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-blue-500 rounded-full mb-4 animate-pulse">
            <Shield className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-white mb-2">
            {isSuccess ? "Password Updated!" : "Create New Password"}
          </h1>
          <p className="text-gray-300">
            {isSuccess
              ? "Your password has been successfully updated"
              : "Choose a strong password for your account"}
          </p>
        </div>

        {/* Reset Password Card */}
        <Card className="backdrop-blur-lg bg-white/10 border-white/20 shadow-2xl animate-slide-up max-w-md m-auto">
          <CardHeader className="text-center">
            <CardTitle className="text-white flex items-center justify-center">
              {isSuccess ? (
                <>
                  <CheckCircle className="w-5 h-5 mr-2 text-emerald-400" />
                  Success
                </>
              ) : (
                <>
                  <Lock className="w-5 h-5 mr-2 text-blue-400" />
                  New Password
                </>
              )}
            </CardTitle>
            <CardDescription className="text-gray-300">
              {isSuccess
                ? "You can now sign in with your new password"
                : `Creating new password for ${email}`}
            </CardDescription>
          </CardHeader>
          <CardContent>
            {!isSuccess ? (
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="password" className="text-white">
                    New Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="password"
                      type={showPassword ? "text" : "password"}
                      placeholder="Enter new password"
                      value={formData.password}
                      onChange={(e) =>
                        setFormData({ ...formData, password: e.target.value })
                      }
                      className="pl-10 pr-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                      required
                      minLength={8}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-gray-400 hover:text-white transition-colors"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {formData.password && (
                    <div className="flex items-center space-x-2 mt-1">
                      <div
                        className={`w-2 h-2 rounded-full ${getPasswordStrengthColor(
                          checkPasswordStrength(formData.password)
                        )}`}
                      ></div>
                      <span className="text-xs text-gray-400">
                        Password strength:{" "}
                        {checkPasswordStrength(formData.password)}
                      </span>
                    </div>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="confirm-password" className="text-white">
                    Confirm New Password
                  </Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
                    <Input
                      id="confirm-password"
                      type={showConfirmPassword ? "text" : "password"}
                      placeholder="Confirm new password"
                      value={formData.confirmPassword}
                      onChange={(e) =>
                        setFormData({
                          ...formData,
                          confirmPassword: e.target.value,
                        })
                      }
                      className="pl-10 pr-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400"
                      required
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setShowConfirmPassword(!showConfirmPassword)
                      }
                      className="absolute right-3 top-3 text-gray-400 hover:text-white transition-colors"
                    >
                      {showConfirmPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {formData.confirmPassword && (
                    <div className="flex items-center space-x-2 mt-1">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          formData.password === formData.confirmPassword
                            ? "bg-emerald-400"
                            : "bg-red-400"
                        }`}
                      ></div>
                      <span className="text-xs text-gray-400">
                        {formData.password === formData.confirmPassword
                          ? "Passwords match"
                          : "Passwords don't match"}
                      </span>
                    </div>
                  )}
                </div>

                {/* Password Requirements */}
                <div className="bg-white/10 rounded-lg p-3 space-y-2">
                  <h4 className="text-white text-sm font-medium">
                    Password Requirements:
                  </h4>
                  <ul className="text-xs text-gray-300 space-y-1">
                    <li
                      className={`flex items-center ${
                        formData.password.length >= 8 ? "text-emerald-400" : ""
                      }`}
                    >
                      <span className="mr-2">
                        {formData.password.length >= 8 ? "✓" : "•"}
                      </span>
                      At least 8 characters long
                    </li>
                    <li
                      className={`flex items-center ${
                        /[A-Z]/.test(formData.password)
                          ? "text-emerald-400"
                          : ""
                      }`}
                    >
                      <span className="mr-2">
                        {/[A-Z]/.test(formData.password) ? "✓" : "•"}
                      </span>
                      One uppercase letter
                    </li>
                    <li
                      className={`flex items-center ${
                        /[a-z]/.test(formData.password)
                          ? "text-emerald-400"
                          : ""
                      }`}
                    >
                      <span className="mr-2">
                        {/[a-z]/.test(formData.password) ? "✓" : "•"}
                      </span>
                      One lowercase letter
                    </li>
                    <li
                      className={`flex items-center ${
                        /[0-9]/.test(formData.password)
                          ? "text-emerald-400"
                          : ""
                      }`}
                    >
                      <span className="mr-2">
                        {/[0-9]/.test(formData.password) ? "✓" : "•"}
                      </span>
                      One number
                    </li>
                    <li
                      className={`flex items-center ${
                        /[^A-Za-z0-9]/.test(formData.password)
                          ? "text-emerald-400"
                          : ""
                      }`}
                    >
                      <span className="mr-2">
                        {/[^A-Za-z0-9]/.test(formData.password) ? "✓" : "•"}
                      </span>
                      One special character
                    </li>
                  </ul>
                </div>

                <Button
                  type="submit"
                  className="w-full bg-blue-500 hover:bg-blue-600 transition-all duration-300 transform hover:scale-105"
                  disabled={isLoading}
                >
                  {isLoading ? "Updating Password..." : "Update Password"}
                </Button>
              </form>
            ) : (
              <div className="space-y-6">
                {/* Success State */}
                <div className="text-center space-y-4">
                  <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-500/20 rounded-full mb-4">
                    <CheckCircle className="w-8 h-8 text-emerald-400" />
                  </div>
                  <div className="space-y-2">
                    <p className="text-white font-medium">
                      Password Updated Successfully!
                    </p>
                    <p className="text-gray-300 text-sm">
                      Your password has been changed. You can now sign in with
                      your new password.
                    </p>
                  </div>
                </div>

                {/* Sign In Button */}
                <Button
                  onClick={handleSignIn}
                  className="w-full bg-blue-500 hover:bg-blue-600 transition-all duration-300 transform hover:scale-105"
                >
                  Sign In Now
                </Button>
              </div>
            )}

            {/* Security Note */}
            <div className="mt-6 bg-blue-500/10 border border-blue-500/20 rounded-lg p-3">
              <div className="flex items-start space-x-2">
                <Shield className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                <div className="text-xs text-gray-300">
                  <p className="font-medium text-blue-400 mb-1">
                    Security Tip:
                  </p>
                  <p>
                    {isSuccess
                      ? "Make sure to update your password in any password managers or saved login information."
                      : "Choose a unique password that you haven't used elsewhere. Consider using a password manager to generate and store strong passwords."}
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
