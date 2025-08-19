"use client";

import axios from "axios";
import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Badge } from "@/components/ui/badge";
import {
  Plus,
  Search,
  Edit,
  Trash2,
  Eye,
  EyeOff,
  Globe,
  Mail,
  CreditCard,
  Shield,
  ShoppingCart,
  Briefcase,
  Gamepad2,
  Plane,
  Settings,
  Heart,
  BookOpen,
  Film,
  Folder,
  User,
  LogOut,
  Copy,
  Check,
  CheckCircle,
  AlertTriangle,
  Loader2,
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useRouter } from "next/navigation";
import { useToast } from "./ToastProvider";
import {
  setLocalStorage,
  getLocalStorage,
  removeLocalStorage,
} from "@/app/utils/storage";

// Delete Confirmation Dialog
const DeleteConfirmDialog = ({ isOpen, onClose, onConfirm, passwordTitle }) => {
  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800/95 backdrop-blur-lg border-slate-700 text-white max-w-md animate-scale-in">
        <DialogHeader>
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-12 h-12 bg-red-500/20 rounded-full flex items-center justify-center">
              <AlertTriangle className="w-6 h-6 text-red-400" />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold">
                Delete Password
              </DialogTitle>
              <DialogDescription className="text-gray-300">
                This action cannot be undone.
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="py-4">
          <p className="text-gray-300 mb-2">Are you sure you want to delete:</p>
          <div className="bg-slate-700/50 rounded-lg p-3 border border-slate-600">
            <p className="text-white font-medium">{passwordTitle}</p>
            <p className="text-sm text-gray-400">
              This password will be permanently removed from your vault.
            </p>
          </div>
        </div>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600"
          >
            Cancel
          </Button>
          <Button
            onClick={onConfirm}
            className="bg-red-500 hover:bg-red-600 text-white transition-all transform hover:scale-105"
          >
            <Trash2 className="w-4 h-4 mr-2" />
            Delete Password
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

// Logout Confirmation Dialog
const LogoutConfirmDialog = ({ isOpen, onClose, onConfirm }) => {
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = () => {
    setIsLoggingOut(true);
    setTimeout(() => {
      onConfirm();
      setIsLoggingOut(false);
    }, 2000);
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="bg-slate-800/95 backdrop-blur-lg border-slate-700 text-white max-w-md animate-scale-in">
        <DialogHeader>
          <div className="flex items-center space-x-3 mb-2">
            <div className="w-12 h-12 bg-amber-500/20 rounded-full flex items-center justify-center">
              <LogOut className="w-6 h-6 text-amber-400" />
            </div>
            <div>
              <DialogTitle className="text-lg font-semibold">
                Sign Out
              </DialogTitle>
              <DialogDescription className="text-gray-300">
                Are you sure you want to sign out?
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>
        <div className="py-4">
          <p className="text-gray-300">
            You will need to sign in again to access your password vault.
          </p>
        </div>
        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={onClose}
            className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600"
            disabled={isLoggingOut}
          >
            Cancel
          </Button>
          <Button
            onClick={handleLogout}
            className="bg-amber-500 hover:bg-amber-600 text-white transition-all transform hover:scale-105"
            disabled={isLoggingOut}
          >
            {isLoggingOut ? (
              <>
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                Signing Out...
              </>
            ) : (
              <>
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
};

export default function Dashboard({ user, onLogout, onUserUpdate }) {
  const router = useRouter();
  const [searchTerm, setSearchTerm] = useState("");
  const [showPasswords, setShowPasswords] = useState({});
  const [copiedId, setCopiedId] = useState(null);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [editingPassword, setEditingPassword] = useState(null);
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showEditPassword, setShowEditPassword] = useState(false);
  const [animatingCards, setAnimatingCards] = useState(new Set());
  const [passwords, setPasswords] = useState([]);
  const [deleteDialog, setDeleteDialog] = useState({
    isOpen: false,
    password: null,
  });
  const [logoutDialog, setLogoutDialog] = useState(false);
  const [newPassword, setNewPassword] = useState({
    title: "",
    username: "",
    password: "",
    website: "",
    category: "Email",
  });
  const { showToast } = useToast();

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

  // Category configuration
  const getCategoryConfig = (category) => {
    const configs = {
      Email: { icon: Mail, color: "bg-red-500", emoji: "📧" },
      Development: { icon: Globe, color: "bg-green-500", emoji: "💻" },
      Finance: { icon: CreditCard, color: "bg-blue-500", emoji: "💳" },
      Social: { icon: User, color: "bg-purple-500", emoji: "👥" },
      Entertainment: { icon: Film, color: "bg-yellow-500", emoji: "🎬" },
      Shopping: { icon: ShoppingCart, color: "bg-pink-500", emoji: "🛒" },
      Work: { icon: Briefcase, color: "bg-orange-500", emoji: "🏢" },
      Gaming: { icon: Gamepad2, color: "bg-indigo-500", emoji: "🎮" },
      Travel: { icon: Plane, color: "bg-teal-500", emoji: "✈️" },
      Utilities: { icon: Settings, color: "bg-gray-500", emoji: "🔌" },
      Health: { icon: Heart, color: "bg-rose-500", emoji: "❤️" },
      Education: { icon: BookOpen, color: "bg-lime-600", emoji: "📚" },
      Government: { icon: Shield, color: "bg-cyan-600", emoji: "🏛️" },
      Other: { icon: Folder, color: "bg-gray-400", emoji: "📂" },
    };

    return (
      configs[category] || { icon: Globe, color: "bg-slate-500", emoji: "🔒" }
    );
  };

  const savedPasswords = async () => {
    try {
      const req = await axios.get(
        `/api/savedPasswords?email=${getLocalStorage("email")}`
      );

      if (req.status === 200) {
        const transformedPasswords = req.data.passwords.map((e) => ({
          _id: e._id,
          title: e.title,
          username: e.username,
          password: e.password,
          website: e.website,
          category: e.category,
          ...getCategoryConfig(e.category),
        }));
        setPasswords(transformedPasswords);
      }
    } catch (error) {
      const status = error?.response?.status;
      if (status === 400) {
        showToast("Missing email", "error");
      } else if (status === 404) {
        showToast("User Not Found", "error");
      } else {
        showToast("Server Error", "error");
      }
    }
  };

  useEffect(() => {
    savedPasswords();
  }, []);

  // Calculate password statistics
  const passwordStats = passwords.reduce(
    (stats, password) => {
      const strength = checkPasswordStrength(password.password);
      if (strength === "strong") stats.strong++;
      else if (strength === "weak") stats.weak++;
      else stats.medium++;
      return stats;
    },
    { strong: 0, medium: 0, weak: 0 }
  );

  // Save to localStorage once, after reduce
  const savedStats = JSON.stringify(passwordStats);
  setLocalStorage("saved", savedStats);

  const togglePasswordVisibility = (_id) => {
    setShowPasswords((prev) => ({
      ...prev,
      [_id]: !prev[_id],
    }));
  };

  const copyToClipboard = async (text, _id) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedId(_id);
      showToast("Password copied to clipboard! 📋", "success");
      setTimeout(() => setCopiedId(null), 2000);
    } catch (err) {
      console.error("Failed to copy: ", err);
      showToast("Failed to copy password", "error");
    }
  };

  const filteredPasswords = passwords.filter(
    (password) =>
      password.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      password.username.toLowerCase().includes(searchTerm.toLowerCase()) ||
      password.website.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const handleAddPassword = async () => {
    const email = getLocalStorage("email");

    if (newPassword.title && newPassword.username && newPassword.password) {
      try {
        const res = await axios.post("/api/addPassword", {
          email,
          title: newPassword.title,
          username: newPassword.username,
          password: newPassword.password,
          website: newPassword.website,
          category: newPassword.category,
        });

        if (res.status === 200 && res.data?.password) {
          const savedPassword = res.data.password;
          const categoryConfig = getCategoryConfig(savedPassword.category);

          setPasswords([
            ...passwords,
            {
              ...savedPassword,
              ...categoryConfig,
            },
          ]);

          setNewPassword({
            title: "",
            username: "",
            password: "",
            website: "",
            category: "Email",
          });

          setShowNewPassword(false);
          setIsAddDialogOpen(false);
          showToast("Password added successfully! 🎉", "success");
        } else {
          showToast("Failed to add password. Try again.", "error");
        }
      } catch (error) {
        console.error("Error adding password:", error);
        showToast("Failed to add password. Try again.", "error");
      }
    } else {
      showToast("Please fill in all required fields", "warning");
    }
  };

  const handleEditPassword = async (password) => {
    setEditingPassword(password);
    setShowEditPassword(false);
    setIsEditDialogOpen(true);
  };

  const handleUpdatePassword = async () => {
    if (editingPassword) {
      setAnimatingCards(new Set([editingPassword._id]));

      try {
        const req = await axios.put(
          `/api/editPassword/${editingPassword._id}`,
          {
            _id: editingPassword._id,
            title: editingPassword.title,
            username: editingPassword.username,
            password: editingPassword.password,
            website: editingPassword.website,
            category: editingPassword.category,
          }
        );

        if (req.data.success) {
          // Update UI
          const categoryConfig = getCategoryConfig(editingPassword.category);
          const updatedPassword = {
            ...editingPassword,
            ...categoryConfig,
          };

          setPasswords(
            passwords.map((p) =>
              p._id === editingPassword._id ? updatedPassword : p
            )
          );

          setIsEditDialogOpen(false);
          setEditingPassword(null);
          setShowEditPassword(false);
          showToast("Password updated successfully! ✨", "success");
        }
      } catch (error) {
        const status = error?.response?.status;
        if (status === 400) {
          showToast("Missing required fields", "error");
        } else if (status === 404) {
          showToast("No matching password found or no changes made", "error");
        } else {
          showToast("Server Error", "error");
        }
      } finally {
        setTimeout(() => {
          setAnimatingCards(new Set());
        }, 500);
      }
    }
  };

  const handleDeletePassword = (password) => {
    setDeleteDialog({ isOpen: true, password });
  };

  const confirmDelete = async () => {
    const { password } = deleteDialog;
    const email = password.email || getLocalStorage("email");

    if (password && password._id && email) {
      try {
        const res = await axios.delete("/api/deletePassword", {
          data: {
            _id: password._id,
            email,
          },
        });

        if (res.status === 200) {
          setTimeout(() => {
            setPasswords(passwords.filter((p) => p._id !== password._id));
            showToast("Password deleted successfully! 🗑️", "success");
            setAnimatingCards(new Set());
            setDeleteDialog({ isOpen: false, password: null });
          }, 500);
        }
      } catch (error) {
        const status = error?.response?.status;
        setDeleteDialog({ isOpen: false, password: null });

        if (status === 400) showToast("Missing _id or email", "error");
        else if (status === 404) showToast("Password not found", "error");
        else showToast("Server Error", "error");
      }

      setAnimatingCards(new Set([password._id]));
    } else {
      showToast("Password ID or email missing", "error");
    }
  };

  const handleLogout = () => {
    setLogoutDialog(true);
    showToast("Signing you out...", "info");
  };

  const confirmLogout = () => {
    setLogoutDialog(false);
    onLogout();
    removeLocalStorage("saved");
    removeLocalStorage("email");
    showToast("Successfully signed out! See you soon! 👋", "success");
  };

  return (
    <div className="min-h-screen bg-slate-900">
      {/* Delete Confirmation Dialog */}
      <DeleteConfirmDialog
        isOpen={deleteDialog.isOpen}
        onClose={() => setDeleteDialog({ isOpen: false, password: null })}
        onConfirm={confirmDelete}
        passwordTitle={deleteDialog.password?.title}
      />

      {/* Logout Confirmation Dialog */}
      <LogoutConfirmDialog
        isOpen={logoutDialog}
        onClose={() => setLogoutDialog(false)}
        onConfirm={confirmLogout}
      />

      {/* Navbar */}
      <nav className="bg-white/10 backdrop-blur-lg border-b border-white/20 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="flex items-center justify-center w-8 h-8 bg-blue-500 rounded-lg">
                <Shield className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-xl font-bold text-white">SecureVault</h1>
            </div>

            {/* User Profile */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  className="relative h-10 w-10 rounded-full hover:bg-white/10 transition-all duration-300"
                >
                  <Avatar className="h-10 w-10 ring-2 ring-white/20">
                    <AvatarImage
                      src={user.avatar || "/placeholder.svg"}
                      // src={user.avatar || "/placeholder.svg"}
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
                  onClick={() => router.push("/profile")}
                >
                  <User className="mr-2 h-4 w-4" />
                  Profile Settings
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

      {/* Main Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-white mb-2">
            Welcome back, {user.name.split(" ")[0]}!
          </h2>
          <p className="text-gray-300">Manage your passwords securely</p>
        </div>

        {/* Search and Add */}
        <div className="flex flex-col space-y-3 sm:space-y-0 sm:flex-row sm:gap-4 mb-8">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-3 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search passwords..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10 bg-white/10 border-white/20 text-white placeholder:text-gray-400 h-11"
            />
          </div>
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
            <DialogTrigger asChild>
              <Button className="bg-blue-500 hover:bg-blue-600 transition-all duration-300 transform hover:scale-105 h-11 w-full sm:w-auto">
                <Plus className="w-4 h-4 mr-2" />
                Add Password
              </Button>
            </DialogTrigger>
            <DialogContent className="bg-slate-800/95 backdrop-blur-lg border-slate-700 text-white max-w-md animate-scale-in">
              <DialogHeader>
                <DialogTitle className="flex items-center space-x-2">
                  <Shield className="w-5 h-5 text-blue-400" />
                  <span>Add New Password</span>
                </DialogTitle>
                <DialogDescription className="text-gray-300">
                  Add a new password to your secure vault.
                </DialogDescription>
              </DialogHeader>
              <div className="grid gap-4 py-4">
                <div className="grid gap-2">
                  <Label htmlFor="title">Title</Label>
                  <Input
                    id="title"
                    placeholder="e.g., Gmail, Facebook"
                    value={newPassword.title}
                    onChange={(e) =>
                      setNewPassword({ ...newPassword, title: e.target.value })
                    }
                    className="bg-slate-700 border-slate-600 text-white focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="username">Username/Email</Label>
                  <Input
                    id="username"
                    placeholder="your@email.com"
                    value={newPassword.username}
                    onChange={(e) =>
                      setNewPassword({
                        ...newPassword,
                        username: e.target.value,
                      })
                    }
                    className="bg-slate-700 border-slate-600 text-white focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="flex gap-2">
                    <div className="relative flex-1">
                      <Input
                        id="password"
                        type={showNewPassword ? "text" : "password"}
                        placeholder="Enter password"
                        value={newPassword.password}
                        onChange={(e) =>
                          setNewPassword({
                            ...newPassword,
                            password: e.target.value,
                          })
                        }
                        className="bg-slate-700 border-slate-600 text-white pr-10 focus:ring-2 focus:ring-blue-500 transition-all"
                      />
                      <Button
                        type="button"
                        variant="ghost"
                        size="sm"
                        onClick={() => setShowNewPassword(!showNewPassword)}
                        className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0 hover:bg-slate-600"
                      >
                        {showNewPassword ? (
                          <EyeOff className="h-3 w-3" />
                        ) : (
                          <Eye className="h-3 w-3" />
                        )}
                      </Button>
                    </div>
                  </div>
                  {newPassword.password && (
                    <div className="flex items-center space-x-2 mt-1">
                      <div
                        className={`w-2 h-2 rounded-full ${
                          checkPasswordStrength(newPassword.password) ===
                          "strong"
                            ? "bg-emerald-400"
                            : checkPasswordStrength(newPassword.password) ===
                              "medium"
                            ? "bg-amber-400"
                            : "bg-red-400"
                        }`}
                      ></div>
                      <span className="text-xs text-gray-400">
                        Strength: {checkPasswordStrength(newPassword.password)}
                      </span>
                    </div>
                  )}
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="website">Website</Label>
                  <Input
                    id="website"
                    placeholder="example.com"
                    value={newPassword.website}
                    onChange={(e) =>
                      setNewPassword({
                        ...newPassword,
                        website: e.target.value,
                      })
                    }
                    className="bg-slate-700 border-slate-600 text-white focus:ring-2 focus:ring-blue-500 transition-all"
                  />
                </div>
                <div className="grid gap-2">
                  <Label htmlFor="category">Category</Label>
                  <Select
                    value={newPassword.category}
                    onValueChange={(value) =>
                      setNewPassword({ ...newPassword, category: value })
                    }
                  >
                    <SelectTrigger className="bg-slate-700 border-slate-600 text-white focus:ring-2 focus:ring-blue-500 transition-all">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent className="bg-slate-700 border-slate-600">
                      <SelectItem value="Email">📧 Email</SelectItem>
                      <SelectItem value="Development">
                        💻 Development
                      </SelectItem>
                      <SelectItem value="Finance">💳 Finance</SelectItem>
                      <SelectItem value="Social">👥 Social</SelectItem>
                      <SelectItem value="Entertainment">
                        🎬 Entertainment
                      </SelectItem>
                      <SelectItem value="Shopping">🛒 Shopping</SelectItem>
                      <SelectItem value="Work">🏢 Work</SelectItem>
                      <SelectItem value="Gaming">🎮 Gaming</SelectItem>
                      <SelectItem value="Travel">✈️ Travel</SelectItem>
                      <SelectItem value="Utilities">🔌 Utilities</SelectItem>
                      <SelectItem value="Health">❤️ Health</SelectItem>
                      <SelectItem value="Education">📚 Education</SelectItem>
                      <SelectItem value="Government">🏛️ Government</SelectItem>
                      <SelectItem value="Other">📂 Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <DialogFooter>
                <Button
                  variant="outline"
                  onClick={() => setIsAddDialogOpen(false)}
                  className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleAddPassword}
                  className="bg-blue-500 hover:bg-blue-600 transition-all transform hover:scale-105"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add Password
                </Button>
              </DialogFooter>
            </DialogContent>
          </Dialog>
        </div>

        

        {/* Password List */}
        <div className="space-y-4">
          <h3 className="text-xl font-semibold text-white mb-4">
            Your Passwords
          </h3>
          {filteredPasswords.map((password, index) => (
            <Card
              key={password._id}
              className={`bg-white/10 backdrop-blur-lg border-white/20 hover:bg-white/15 transition-all duration-300 animate-slide-up ${
                animatingCards.has(password.id) ? "animate-pulse-scale" : ""
              }`}
              style={{ animationDelay: `${index * 100}ms` }}
            >
              <CardContent className="p-4 sm:p-6">
                {/* Mobile Layout */}
                <div className="block sm:hidden space-y-4">
                  {/* Header Row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div
                        className={`w-10 h-10 sm:w-12 sm:h-12 rounded-lg ${password.color} flex items-center justify-center transition-transform hover:scale-110`}
                      >
                        <password.icon className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-base sm:text-lg font-semibold text-white truncate">
                          {password.title}
                        </h4>
                        <p className="text-sm text-gray-300 truncate">
                          {password.username}
                        </p>
                      </div>
                    </div>
                    {/* Mobile Action Buttons */}
                    <div className="flex items-center space-x-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleEditPassword(password)}
                        className="h-8 w-8 p-0 hover:bg-blue-500/20 text-blue-400 hover:text-blue-300 transition-all transform hover:scale-110"
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => handleDeletePassword(password)}
                        className="h-8 w-8 p-0 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all transform hover:scale-110"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>

                  {/* Category and Website Row */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Badge
                        variant="secondary"
                        className="bg-white/20 text-white text-xs"
                      >
                        {password.category}
                      </Badge>
                      <span className="text-xs text-gray-400 truncate">
                        {password.website}
                      </span>
                    </div>
                    <div
                      className={`w-2 h-2 rounded-full ${
                        checkPasswordStrength(password.password) === "strong"
                          ? "bg-emerald-400"
                          : checkPasswordStrength(password.password) ===
                            "medium"
                          ? "bg-amber-400"
                          : "bg-red-400"
                      } animate-pulse`}
                      title={`Password strength: ${checkPasswordStrength(
                        password.password
                      )}`}
                    ></div>
                  </div>

                  {/* Password Row */}
                  <div className="flex items-center space-x-2 bg-white/10 rounded-lg p-3 hover:bg-white/15 transition-all">
                    <span className="text-white font-mono text-sm flex-1 truncate">
                      {showPasswords[password._id]
                        ? password.password
                        : "••••••••"}
                    </span>
                    <div className="flex items-center space-x-1">
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => togglePasswordVisibility(password._id)}
                        className="h-7 w-7 p-0 hover:bg-white/20 transition-all transform hover:scale-110"
                      >
                        {showPasswords[password._id] ? (
                          <EyeOff className="h-3 w-3 text-gray-300" />
                        ) : (
                          <Eye className="h-3 w-3 text-gray-300" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          copyToClipboard(password.password, password._id)
                        }
                        className="h-7 w-7 p-0 hover:bg-white/20 transition-all transform hover:scale-110"
                      >
                        {copiedId === password._id ? (
                          <Check className="h-3 w-3 text-emerald-400 animate-bounce" />
                        ) : (
                          <Copy className="h-3 w-3 text-gray-300" />
                        )}
                      </Button>
                    </div>
                  </div>
                </div>

                {/* Desktop Layout */}
                <div className="hidden sm:flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div
                      className={`w-12 h-12 rounded-lg ${password.color} flex items-center justify-center transition-transform hover:scale-110`}
                    >
                      <password.icon className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h4 className="text-lg font-semibold text-white">
                        {password.title}
                      </h4>
                      <p className="text-gray-300">{password.username}</p>
                      <div className="flex items-center space-x-2 mt-1">
                        <Badge
                          variant="secondary"
                          className="bg-white/20 text-white"
                        >
                          {password.category}
                        </Badge>
                        <span className="text-sm text-gray-400">
                          {password.website}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    {/* Password Field */}
                    <div className="flex items-center space-x-2 bg-white/10 rounded-lg px-3 py-2 hover:bg-white/15 transition-all">
                      <span className="text-white font-mono">
                        {showPasswords[password._id]
                          ? password.password
                          : "••••••••"}
                      </span>
                      <div
                        className={`w-2 h-2 rounded-full ${
                          checkPasswordStrength(password.password) === "strong"
                            ? "bg-emerald-400"
                            : checkPasswordStrength(password.password) ===
                              "medium"
                            ? "bg-amber-400"
                            : "bg-red-400"
                        } animate-pulse`}
                        title={`Password strength: ${checkPasswordStrength(
                          password.password
                        )}`}
                      ></div>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() => togglePasswordVisibility(password._id)}
                        className="h-6 w-6 p-0 hover:bg-white/20 transition-all transform hover:scale-110"
                      >
                        {showPasswords[password._id] ? (
                          <EyeOff className="h-3 w-3 text-gray-300" />
                        ) : (
                          <Eye className="h-3 w-3 text-gray-300" />
                        )}
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        onClick={() =>
                          copyToClipboard(password.password, password._id)
                        }
                        className="h-6 w-6 p-0 hover:bg-white/20 transition-all transform hover:scale-110"
                      >
                        {copiedId === password._id ? (
                          <Check className="h-3 w-3 text-emerald-400 animate-bounce" />
                        ) : (
                          <Copy className="h-3 w-3 text-gray-300" />
                        )}
                      </Button>
                    </div>

                    {/* Action Buttons */}
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleEditPassword(password)}
                      className="h-8 w-8 p-0 hover:bg-blue-500/20 text-blue-400 hover:text-blue-300 transition-all transform hover:scale-110"
                    >
                      <Edit className="h-4 w-4" />
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => handleDeletePassword(password)}
                      className="h-8 w-8 p-0 hover:bg-red-500/20 text-red-400 hover:text-red-300 transition-all transform hover:scale-110"
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mt-8">
          <Card className="bg-white/10 backdrop-blur-lg border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">
                Total Passwords
              </CardTitle>
              <Shield className="h-4 w-4 text-blue-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {passwords.length}
              </div>
              <p className="text-xs text-gray-300">Securely stored</p>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur-lg border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">
                Strong Passwords
              </CardTitle>
              <Shield className="h-4 w-4 text-emerald-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {passwordStats.strong}
              </div>
              <p className="text-xs text-gray-300">
                Meeting security standards
              </p>
            </CardContent>
          </Card>
          <Card className="bg-white/10 backdrop-blur-lg border-white/20 hover:bg-white/15 transition-all duration-300 hover:scale-105 sm:col-span-2 lg:col-span-1">
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium text-white">
                Weak Passwords
              </CardTitle>
              <Shield className="h-4 w-4 text-red-400" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold text-white">
                {passwordStats.weak}
              </div>
              <p className="text-xs text-gray-300">Need attention</p>
            </CardContent>
          </Card>
        </div>

        {filteredPasswords.length === 0 && (
          <div className="text-center py-12 animate-fade-in">
            <Shield className="w-16 h-16 text-gray-400 mx-auto mb-4 animate-pulse" />
            <h3 className="text-xl font-semibold text-white mb-2">
              No passwords found
            </h3>
            <p className="text-gray-300">
              Try adjusting your search or add a new password
            </p>
          </div>
        )}
      </div>

      {/* Edit Password Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="bg-slate-800/95 backdrop-blur-lg border-slate-700 text-white max-w-md animate-scale-in">
          <DialogHeader>
            <DialogTitle className="flex items-center space-x-2">
              <Edit className="w-5 h-5 text-blue-400" />
              <span>Edit Password</span>
            </DialogTitle>
            <DialogDescription className="text-gray-300">
              Update your password information.
            </DialogDescription>
          </DialogHeader>
          {editingPassword && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label htmlFor="edit-title">Title</Label>
                <Input
                  id="edit-title"
                  value={editingPassword.title}
                  onChange={(e) =>
                    setEditingPassword({
                      ...editingPassword,
                      title: e.target.value,
                    })
                  }
                  className="bg-slate-700 border-slate-600 text-white focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-username">Username/Email</Label>
                <Input
                  id="edit-username"
                  value={editingPassword.username}
                  onChange={(e) =>
                    setEditingPassword({
                      ...editingPassword,
                      username: e.target.value,
                    })
                  }
                  className="bg-slate-700 border-slate-600 text-white focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-password">Password</Label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <Input
                      id="edit-password"
                      type={showEditPassword ? "text" : "password"}
                      value={editingPassword.password}
                      onChange={(e) =>
                        setEditingPassword({
                          ...editingPassword,
                          password: e.target.value,
                        })
                      }
                      className="bg-slate-700 border-slate-600 text-white pr-10 focus:ring-2 focus:ring-blue-500 transition-all"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowEditPassword(!showEditPassword)}
                      className="absolute right-2 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0 hover:bg-slate-600"
                    >
                      {showEditPassword ? (
                        <EyeOff className="h-3 w-3" />
                      ) : (
                        <Eye className="h-3 w-3" />
                      )}
                    </Button>
                  </div>
                </div>
                {editingPassword.password && (
                  <div className="flex items-center space-x-2 mt-1">
                    <div
                      className={`w-2 h-2 rounded-full ${
                        checkPasswordStrength(editingPassword.password) ===
                        "strong"
                          ? "bg-emerald-400"
                          : checkPasswordStrength(editingPassword.password) ===
                            "medium"
                          ? "bg-amber-400"
                          : "bg-red-400"
                      }`}
                    ></div>
                    <span className="text-xs text-gray-400">
                      Strength:{" "}
                      {checkPasswordStrength(editingPassword.password)}
                    </span>
                  </div>
                )}
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-website">Website</Label>
                <Input
                  id="edit-website"
                  value={editingPassword.website}
                  onChange={(e) =>
                    setEditingPassword({
                      ...editingPassword,
                      website: e.target.value,
                    })
                  }
                  className="bg-slate-700 border-slate-600 text-white focus:ring-2 focus:ring-blue-500 transition-all"
                />
              </div>
              <div className="grid gap-2">
                <Label htmlFor="edit-category">Category</Label>
                <Select
                  value={editingPassword.category}
                  onValueChange={(value) =>
                    setEditingPassword({ ...editingPassword, category: value })
                  }
                >
                  <SelectTrigger className="bg-slate-700 border-slate-600 text-white focus:ring-2 focus:ring-blue-500 transition-all">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-slate-700 border-slate-600">
                    <SelectItem value="Email">📧 Email</SelectItem>
                    <SelectItem value="Development">💻 Development</SelectItem>
                    <SelectItem value="Finance">💳 Finance</SelectItem>
                    <SelectItem value="Social">👥 Social</SelectItem>
                    <SelectItem value="Entertainment">
                      🎬 Entertainment
                    </SelectItem>
                    <SelectItem value="Shopping">🛒 Shopping</SelectItem>
                    <SelectItem value="Work">🏢 Work</SelectItem>
                    <SelectItem value="Gaming">🎮 Gaming</SelectItem>
                    <SelectItem value="Travel">✈️ Travel</SelectItem>
                    <SelectItem value="Utilities">🔌 Utilities</SelectItem>
                    <SelectItem value="Health">❤️ Health</SelectItem>
                    <SelectItem value="Education">📚 Education</SelectItem>
                    <SelectItem value="Government">🏛️ Government</SelectItem>
                    <SelectItem value="Other">📂 Other</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          )}
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setIsEditDialogOpen(false)}
              className="bg-slate-700 border-slate-600 text-white hover:bg-slate-600"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpdatePassword}
              className="bg-blue-500 hover:bg-blue-600 transition-all transform hover:scale-105"
            >
              <CheckCircle className="w-4 h-4 mr-2" />
              Update Password
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
