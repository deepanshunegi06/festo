import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useState, useEffect } from "react";
import { Loader2, Upload } from "lucide-react";
import { useAuthStore } from "@/lib/store";
import { useToastStore } from "@/lib/toast";
import { apiPut, apiPost, apiUpload } from "@/lib/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { ToastContainer } from "@/lib/toast";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

export const Route = createFileRoute("/profile/settings")({
  head: () => ({ meta: [{ title: "Profile Settings — Passport" }] }),
  component: ProfileSettings,
});

const INTERESTS_LIST = [
  "Technology", "Music", "Sports", "Arts", "Food", "Travel",
  "Photography", "Gaming", "Reading", "Fitness", "Design", "Business",
  "Science", "History", "Movies", "Comedy",
];

const CITIES = [
  "Delhi", "Mumbai", "Bangalore", "Hyderabad", "Chennai", "Kolkata",
  "Pune", "Ahmedabad", "Jaipur", "Lucknow", "Chandigarh", "Indore",
  "Surat", "Vadodara", "Other",
];

function ProfileSettings() {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const setUser = useAuthStore((s) => s.setUser);
  const addToast = useToastStore((s) => s.addToast);

  const [isSaving, setIsSaving] = useState(false);
  const [isUploadingAvatar, setIsUploadingAvatar] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const [name, setName] = useState("");
  const [bio, setBio] = useState("");
  const [city, setCity] = useState("");
  const [interests, setInterests] = useState<string[]>([]);
  const [college, setCollege] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [avatarPreview, setAvatarPreview] = useState("");

  // Auth check and initialization
  useEffect(() => {
    console.log("[ProfileSettings] useEffect - checking auth. User:", user?.id);
    
    if (!user) {
      console.log("[ProfileSettings] No user - redirecting to login");
      navigate({ to: "/login" });
      return;
    }

    // Initialize form with user data
    setName(user.name || "");
    setBio(user.bio || "");
    setCity(user.city || "");
    setInterests(user.interests || []);
    setCollege(user.college || "");
    setAvatarPreview(user.avatarUrl || "");
    setIsLoading(false);
    
    console.log("[ProfileSettings] User authenticated, form initialized");
  }, [user, navigate]);

  const toggleInterest = (interest: string) => {
    setInterests((prev) =>
      prev.includes(interest)
        ? prev.filter((i) => i !== interest)
        : [...prev, interest]
    );
  };

  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    console.log("[Avatar] File selected:", file?.name, file?.size);
    
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      console.warn("[Avatar] Invalid file type:", file.type);
      addToast("error", "Invalid file", "Please select an image file");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      console.warn("[Avatar] File too large:", file.size);
      addToast("error", "File too large", "Image must be less than 5MB");
      return;
    }

    try {
      console.log("[Avatar] Processing file...");
      const reader = new FileReader();
      reader.onload = (e) => {
        const preview = e.target?.result as string;
        console.log("[Avatar] Preview ready");
        setAvatarPreview(preview);
      };
      reader.readAsDataURL(file);

      await uploadAvatarToServer(file);
    } catch (error) {
      console.error("[Avatar] Error:", error);
      addToast("error", "Error", "Failed to process image");
    }
  };

  const uploadAvatarToServer = async (file: File) => {
    if (!user) {
      console.error("[Avatar Upload] No user found");
      return;
    }

    try {
      console.log("[Avatar Upload] Starting upload...");
      setIsUploadingAvatar(true);
      const formData = new FormData();
      formData.append("avatar", file);

      console.log("[Avatar Upload] Calling apiUpload...");
      const result = await apiUpload("/uploads/avatar", formData);
      console.log("[Avatar Upload] Response:", result);

      if (result.success && result.data) {
        console.log("[Avatar Upload] Success! Avatar URL:", result.data.avatarUrl);
        const updatedUser = {
          ...user,
          avatarUrl: result.data.avatarUrl,
          cloudinaryPublicId: result.data.cloudinaryPublicId,
        };
        setUser(updatedUser);
        setAvatarPreview(result.data.avatarUrl);
        addToast("success", "Avatar uploaded!", "Your profile photo has been updated");
      } else {
        throw new Error(result.error || "Failed to upload avatar");
      }
    } catch (error: any) {
      console.error("[Avatar Upload] Error:", error);
      addToast("error", "Upload failed", error.message || "Failed to upload avatar");
      setAvatarPreview(user?.avatarUrl || "");
    } finally {
      setIsUploadingAvatar(false);
    }
  };

  const handleSaveProfile = async () => {
    if (!user) return;

    try {
      setIsSaving(true);
      const updates: any = {};

      if (name !== user.name) updates.name = name;
      if (bio !== user.bio) updates.bio = bio;
      if (city !== user.city) updates.city = city;
      if (college !== user.college) updates.college = college;
      if (JSON.stringify(interests) !== JSON.stringify(user.interests))
        updates.interests = interests;

      if (Object.keys(updates).length > 0) {
        const result = await apiPut("/users/profile", updates);

        if (result.success && result.data) {
          setUser({ ...user, ...result.data });
          addToast("success", "Saved!", "Profile updated successfully");
        } else {
          addToast("error", "Error", result.error || "Failed to save profile");
        }
      } else {
        addToast("info", "No changes", "Nothing to save");
      }
    } catch (error: any) {
      addToast("error", "Error", error.message || "Failed to save profile");
    } finally {
      setIsSaving(false);
    }
  };

  const handleSetPassword = async () => {
    if (!password || !confirmPassword) {
      addToast("error", "Required", "Please enter both passwords");
      return;
    }

    if (password !== confirmPassword) {
      addToast("error", "Mismatch", "Passwords don't match");
      return;
    }

    if (password.length < 8) {
      addToast("error", "Too short", "Password must be at least 8 characters");
      return;
    }

    try {
      setIsSaving(true);
      const result = await apiPost("/auth/set-password", { password });

      if (result.success) {
        addToast("success", "Password set!", "Your password has been updated");
        setPassword("");
        setConfirmPassword("");
      } else {
        addToast("error", "Error", result.error || "Failed to set password");
      }
    } catch (error: any) {
      addToast("error", "Error", error.message || "Failed to set password");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading || !user) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="h-8 w-8 animate-spin mx-auto mb-4" />
          <p className="text-muted-foreground">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <>
      <ToastContainer />
      <div className="min-h-screen bg-gradient-to-b from-background to-background/80">
        <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12">
          {/* Header */}
          <div className="mb-8 sm:mb-10">
            <h1 className="text-4xl sm:text-3xl font-bold tracking-tight">Profile Settings</h1>
            <p className="text-muted-foreground mt-2 text-base">
              Make your profile shine. Update your information and let others know who you are.
            </p>
          </div>

          {/* Avatar Section */}
          <div className="bg-card/50 backdrop-blur border border-border/50 rounded-xl p-6 sm:p-8 mb-6 hover:border-border/80 transition-colors">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <div className="w-1 h-5 bg-blue-500 rounded-full"></div>
              Profile Photo
            </h2>
            <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
              <div className="relative">
                <div className="h-28 w-28 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center overflow-hidden ring-2 ring-ring/50 shadow-lg">
                  {avatarPreview ? (
                    <img
                      src={avatarPreview}
                      alt="Avatar"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-4xl font-semibold text-white">{user.name?.[0] || "?"}</span>
                  )}
                </div>
                {isUploadingAvatar && (
                  <div className="absolute inset-0 rounded-full bg-black/20 flex items-center justify-center">
                    <Loader2 className="h-6 w-6 animate-spin text-white" />
                  </div>
                )}
              </div>
              <div className="flex-1">
                <label htmlFor="avatar-upload" className="cursor-pointer block">
                  <Button 
                    asChild 
                    variant="default" 
                    className="mb-3 w-full sm:w-auto"
                    disabled={isUploadingAvatar}
                  >
                    <span className="flex items-center justify-center gap-2">
                      {isUploadingAvatar ? (
                        <Loader2 className="h-4 w-4 animate-spin" />
                      ) : (
                        <Upload className="h-4 w-4" />
                      )}
                      {isUploadingAvatar ? "Uploading..." : "Upload Photo"}
                    </span>
                  </Button>
                  <input
                    id="avatar-upload"
                    type="file"
                    accept="image/*"
                    onChange={handleAvatarChange}
                    disabled={isUploadingAvatar}
                    className="hidden"
                  />
                </label>
                <p className="text-sm text-muted-foreground">
                  JPG, PNG or WebP • Max 5MB
                </p>
              </div>
            </div>
          </div>

          {/* Name */}
          <div className="bg-card/50 backdrop-blur border border-border/50 rounded-xl p-6 sm:p-8 mb-6 hover:border-border/80 transition-colors">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <div className="w-1 h-5 bg-emerald-500 rounded-full"></div>
              Basic Info
            </h2>
            <div className="space-y-5">
              <div>
                <Label htmlFor="name" className="text-sm font-medium mb-2 block">Full Name</Label>
                <Input
                  id="name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your full name"
                  disabled={isSaving || isUploadingAvatar}
                  className="h-10"
                />
              </div>
              <div>
                <Label htmlFor="bio" className="text-sm font-medium mb-2 block">Bio</Label>
                <Textarea
                  id="bio"
                  value={bio}
                  onChange={(e) => setBio(e.target.value)}
                  placeholder="Tell others about yourself..."
                  rows={3}
                  disabled={isSaving || isUploadingAvatar}
                  className="resize-none"
                />
                <p className="text-xs text-muted-foreground mt-1">{bio.length}/160</p>
              </div>
            </div>
          </div>

          {/* Location & College */}
          <div className="bg-card/50 backdrop-blur border border-border/50 rounded-xl p-6 sm:p-8 mb-6 hover:border-border/80 transition-colors">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <div className="w-1 h-5 bg-amber-500 rounded-full"></div>
              Location & Education
            </h2>
            <div className="space-y-5">
              <div>
                <Label htmlFor="city" className="text-sm font-medium mb-2 block">City</Label>
                <Select value={city} onValueChange={setCity} disabled={isSaving || isUploadingAvatar}>
                  <SelectTrigger id="city" className="h-10">
                    <SelectValue placeholder="Select your city" />
                  </SelectTrigger>
                  <SelectContent>
                    {CITIES.map((c) => (
                      <SelectItem key={c} value={c}>
                        {c}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="college" className="text-sm font-medium mb-2 block">College</Label>
                <Input
                  id="college"
                  value={college}
                  onChange={(e) => setCollege(e.target.value)}
                  placeholder="Your college name"
                  disabled={isSaving || isUploadingAvatar}
                  className="h-10"
                />
              </div>
            </div>
          </div>

          {/* Interests */}
          <div className="bg-card/50 backdrop-blur border border-border/50 rounded-xl p-6 sm:p-8 mb-6 hover:border-border/80 transition-colors">
            <h2 className="text-lg font-semibold mb-6 flex items-center gap-2">
              <div className="w-1 h-5 bg-rose-500 rounded-full"></div>
              Interests
            </h2>
            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4">
              {INTERESTS_LIST.map((interest) => (
                <button
                  key={interest}
                  onClick={() => toggleInterest(interest)}
                  disabled={isSaving || isUploadingAvatar}
                  className={`px-3 py-2 text-sm rounded-lg border-2 font-medium transition-all ${
                    interests.includes(interest)
                      ? "bg-blue-500/15 border-blue-500 text-blue-600"
                      : "border-input hover:border-primary text-foreground/80"
                  }`}
                >
                  {interest}
                </button>
              ))}
            </div>
            <p className="text-xs text-muted-foreground mt-4">
              {interests.length} selected
            </p>
          </div>

          {/* Password for Google users */}
          {user.googleId && (
            <div className="bg-card/50 backdrop-blur border border-border/50 rounded-xl p-6 sm:p-8 mb-6 hover:border-border/80 transition-colors">
              <h2 className="text-lg font-semibold mb-2 flex items-center gap-2">
                <div className="w-1 h-5 bg-orange-500 rounded-full"></div>
                Password
              </h2>
              <p className="text-sm text-muted-foreground mb-6">
                Set a password to log in with email
              </p>
              <div className="space-y-5">
                <div>
                  <Label htmlFor="password" className="text-sm font-medium mb-2 block">Password</Label>
                  <Input
                    id="password"
                    type="password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a password"
                    disabled={isSaving || isUploadingAvatar}
                    className="h-10"
                  />
                </div>
                <div>
                  <Label htmlFor="confirmPassword" className="text-sm font-medium mb-2 block">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm your password"
                    disabled={isSaving || isUploadingAvatar}
                    className="h-10"
                  />
                </div>
                <Button
                  onClick={handleSetPassword}
                  disabled={isSaving || isUploadingAvatar}
                  variant="outline"
                  className="w-full sm:w-auto"
                >
                  {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                  Set Password
                </Button>
              </div>
            </div>
          )}

          {/* Save Button */}
          <div className="flex flex-col sm:flex-row gap-3 sticky bottom-0 bg-gradient-to-t from-background via-background to-background/0 pt-4 -mx-4 sm:-mx-6 px-4 sm:px-6 pb-4">
            <Button
              onClick={handleSaveProfile}
              disabled={isSaving || isUploadingAvatar}
              size="lg"
              className="sm:flex-1 h-11 font-medium"
            >
              {isSaving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
            <Button
              onClick={() => navigate({ to: "/" })}
              variant="outline"
              size="lg"
              disabled={isSaving || isUploadingAvatar}
              className="h-11 font-medium"
            >
              Cancel
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
