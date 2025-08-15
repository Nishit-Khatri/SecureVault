"use client"

import { useState, useCallback, useRef } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar"
import { Label } from "@/components/ui/label"
import { ArrowLeft, Camera, Settings, CheckCircle, Loader2, Shield } from "lucide-react"
import React from "react"

const ProfileView = React.memo(({ user, onBack, onUserUpdate, showToast, passwordStats, totalPasswords }) => {
  const fileInputRef = useRef(null)
  const [isSaving, setIsSaving] = useState(false)

  // Separate state for each field to prevent re-renders
  const [profileName, setProfileName] = useState(user.name)
  const [profileEmail, setProfileEmail] = useState(user.email)
  const [profileAvatar, setProfileAvatar] = useState(user.avatar)
  const [currentPassword, setCurrentPassword] = useState("")
  const [newPasswordField, setNewPasswordField] = useState("")
  const [confirmPassword, setConfirmPassword] = useState("")

  // Memoized handlers to prevent re-renders
  const handleProfileNameChange = useCallback((e) => {
    setProfileName(e.target.value)
  }, [])

  const handleProfileEmailChange = useCallback((e) => {
    setProfileEmail(e.target.value)
  }, [])
 

  return (
    <div className="max-w-screen mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="mb-6">
        <Button variant="ghost" onClick={onBack} className="text-white hover:bg-white/30 mb-4">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Dashboard
        </Button>
        <h2 className="text-3xl font-bold text-white mb-2">Profile Settings</h2>
        <p className="text-gray-300">Manage your account settings and preferences</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        {/* Profile Card */}
        <Card className="md:col-span-1 bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="p-6">
            <div className="flex flex-col items-center text-center">
              <div className="relative mb-4">
                <Avatar className="h-24 w-24 ring-4 ring-white/20">
                  <AvatarImage src={profileAvatar || "/placeholder.svg"} alt={profileName} />
                  <AvatarFallback className="bg-blue-500 text-white text-2xl">
                    {profileName
                      .split(" ")
                      .map((n) => n[0])
                      .join("")}
                  </AvatarFallback>
                </Avatar>
              </div>
              <h3 className="text-xl font-semibold text-white mb-1">{profileName}</h3>
              <p className="text-gray-300 mb-4">{profileEmail}</p>
            </div>
          </CardContent>
        </Card>

        {/* Settings Form */}
        <Card className="md:col-span-2 bg-white/10 backdrop-blur-lg border-white/20">
          <CardHeader>
            <CardTitle className="text-white flex items-center">
              <Settings className="w-5 h-5 mr-2" />
              Account Information
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="grid gap-4 md:grid-cols-2">
              <div className="space-y-2">
                <Label htmlFor="profile-name" className="text-white">
                  Full Name
                </Label>
                <Input
                  id="profile-name"
                  value={profileName}
                  onChange={handleProfileNameChange}
                  disabled
                  className="bg-slate-700 border-slate-600 text-white focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="profile-email" className="text-white">
                  Email Address
                </Label>
                <Input
                  id="profile-email"
                  type="email"
                  value={profileEmail}
                  onChange={handleProfileEmailChange}
                  disabled
                  className="bg-slate-700 border-slate-600 text-white focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-8">
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-300">Total Passwords</p>
                <p className="text-2xl font-bold text-white">{totalPasswords}</p>
              </div>
              <Shield className="h-8 w-8 text-blue-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-300">Strong Passwords</p>
                <p className="text-2xl font-bold text-white">{passwordStats.strong}</p>
              </div>
              <CheckCircle className="h-8 w-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>
        <Card className="bg-white/10 backdrop-blur-lg border-white/20">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-300">Account Security</p>
                <p className="text-lg font-semibold text-emerald-400">Excellent</p>
              </div>
              <Shield className="h-8 w-8 text-emerald-400" />
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  )
})

ProfileView.displayName = "ProfileView"

export default ProfileView
