"use client";

import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Shield, Lock, Users, ArrowRight, Globe } from "lucide-react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/ToastProvider";

export default function LandingPage() {
  const router = useRouter();
  const [isLoading, setIsLoading] = useState(false);
  const { showToast } = useToast();

  const handleGetStarted = () => {
    setIsLoading(true);
    showToast("Let's get you started! 🚀", "info");
    setTimeout(() => {
      router.push("/signup");
      setIsLoading(false);
    }, 1500);
  };

  const handleSignIn = () => {
    showToast("Redirecting to sign in... 🔐", "info");
    setTimeout(() => {
      router.push("/signin");
    }, 1500);
  };

  const features = [
    {
      icon: Shield,
      title: "Military-Grade Security",
      description:
        "Your passwords are encrypted with AES-256 encryption, the same standard used by banks and governments.",
    },
    {
      icon: Lock,
      title: "Zero-Knowledge Architecture",
      description:
        "We never see your passwords. Everything is encrypted locally before it reaches our servers.",
    },
    {
      icon: Users,
      title: "Secure Sharing",
      description:
        "Share passwords safely with family and team members without compromising security.",
    },
    {
      icon: Globe,
      title: "Cross-Device Sync",
      description:
        "Access your passwords securely from any browser, on any device—your data stays in sync, always.",
    },
  ];

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Hero Section */}
      <div className="relative overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 bg-gradient-to-br from-blue-600/20 via-purple-600/20 to-slate-900"></div>
        <div className="absolute inset-0 bg-[url('data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iNjAiIGhlaWdodD0iNjAiIHZpZXdCb3g9IjAgMCA2MCA2MCIgeG1sbnM9Imh0dHA6Ly93d3cudzMub3JnLzIwMDAvc3ZnIj48ZyBmaWxsPSJub25lIiBmaWxsLXJ1bGU9ImV2ZW5vZGQiPjxnIGZpbGw9IiM5QzkyQUMiIGZpbGwtb3BhY2l0eT0iMC4xIj48Y2lyY2xlIGN4PSIzMCIgY3k9IjMwIiByPSIyIi8+PC9nPjwvZz48L3N2Zz4=')] opacity-20"></div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
          <div className="text-center">
            {/* Logo */}
            <div className="inline-flex items-center justify-center w-20 h-20 bg-blue-500 rounded-full mb-8 animate-pulse">
              <Shield className="w-10 h-10 text-white" />
            </div>

            {/* Hero Text */}
            <h1 className="text-4xl sm:text-6xl font-bold text-white mb-6 animate-fade-in">
              Your Digital Life,
              <span className="block text-transparent bg-clip-text bg-gradient-to-r from-blue-400 to-purple-400">
                Perfectly Secured
              </span>
            </h1>

            <p className="text-xl text-gray-300 mb-8 max-w-3xl mx-auto animate-slide-up">
              SecureVault is the most trusted password manager. Generate, store,
              and manage all your passwords in one secure place.
            </p>

            {/* CTA Buttons */}
            <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-12 animate-slide-up">
              <Button
                onClick={handleGetStarted}
                disabled={isLoading}
                className="bg-blue-500 hover:bg-blue-600 text-white px-8 py-4 text-lg font-semibold transition-all duration-300 transform hover:scale-105 min-w-[200px]"
              >
                {isLoading ? (
                  <div className="flex items-center">
                    <div className="animate-spin rounded-full h-5 w-5 border-b-2 border-white mr-2"></div>
                    Loading...
                  </div>
                ) : (
                  <>
                    Get Started Free
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </>
                )}
              </Button>
              <Button
                variant="outline"
                onClick={handleSignIn}
                className="border-white/20 text-white hover:bg-white/30 px-8 py-4 text-lg font-semibold transition-all duration-300 bg-transparent"
              >
                Sign In
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Features Section */}
      <div className="py-20 bg-slate-800/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl sm:text-4xl font-bold text-white mb-4">
              Why Choose SecureVault?
            </h2>
            <p className="text-xl text-gray-300 max-w-2xl mx-auto">
              Built with security-first principles and designed for everyone
              from individuals to enterprises.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card
                key={index}
                className="bg-white/10 backdrop-blur-lg border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105 animate-slide-up"
                style={{ animationDelay: `${index * 100}ms` }}
              >
                <CardHeader className="text-center">
                  <div className="inline-flex items-center justify-center w-12 h-12 bg-blue-500/20 rounded-lg mb-4 mx-auto">
                    <feature.icon className="w-6 h-6 text-blue-400" />
                  </div>
                  <CardTitle className="text-white text-lg">
                    {feature.title}
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <CardDescription className="text-gray-300 text-center">
                    {feature.description}
                  </CardDescription>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </div>

      {/* Footer */}
      <footer className="bg-slate-800/50 border-t border-white/10 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col md:flex-row justify-between items-center">
            <div className="flex items-center mb-4 md:mb-0">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-500 rounded-lg mr-3">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold text-white">SecureVault</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
