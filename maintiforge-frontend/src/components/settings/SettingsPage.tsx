
import { useEffect, useRef, useState } from "react";

import {
  UserRound,
  Mail,
  ShieldCheck,
  Palette,
  Camera,
  LockKeyhole,
  Save,
  Eye,
  EyeOff,
  CheckCircle2,
  AlertCircle,
  LoaderCircle,
} from "lucide-react";

import {
  authApi,
  type AuthUser,
} from "../../services/api";

import type { Theme } from "../layout/Sidebar";

import "./SettingsPage.css";

interface SettingsPageProps {
  user: AuthUser;
  theme: Theme;
  onThemeChange: (theme: Theme) => void;
  onUserUpdated: (user: AuthUser) => void;
}

type Message = {
  type: "success" | "error";
  text: string;
} | null;

function SettingsPage({
  user,
  theme,
  onThemeChange,
  onUserUpdated,
}: SettingsPageProps) {
  const [profile, setProfile] = useState<AuthUser>(user);

  const [firstName, setFirstName] = useState(
    user.firstName || user.fullName.split(" ")[0] || ""
  );

  const [lastName, setLastName] = useState(
    user.lastName ||
      user.fullName.split(" ").slice(1).join(" ") ||
      ""
  );

  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const [showCurrentPassword, setShowCurrentPassword] = useState(false);
  const [showNewPassword, setShowNewPassword] = useState(false);

  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoLoading, setPhotoLoading] = useState(false);

  const [profileLoading, setProfileLoading] = useState(false);
  const [passwordLoading, setPasswordLoading] = useState(false);

  const [profileMessage, setProfileMessage] = useState<Message>(null);
  const [passwordMessage, setPasswordMessage] = useState<Message>(null);
  const [photoMessage, setPhotoMessage] = useState<Message>(null);

  const fileInputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setProfile(user);

    setFirstName(
      user.firstName || user.fullName.split(" ")[0] || ""
    );

    setLastName(
      user.lastName ||
        user.fullName.split(" ").slice(1).join(" ") ||
        ""
    );
  }, [user]);

  // Load authenticated profile photo.
  useEffect(() => {
    let objectUrl: string | null = null;
    let cancelled = false;

    const loadPhoto = async () => {
      if (!profile.profilePhotoUrl) {
        setPhotoUrl(null);
        return;
      }

      setPhotoLoading(true);

      try {
        const photoBlob = await authApi.getProfilePhoto();

        if (cancelled) return;

        objectUrl = URL.createObjectURL(photoBlob);
        setPhotoUrl(objectUrl);
      } catch {
        if (!cancelled) {
          setPhotoUrl(null);
        }
      } finally {
        if (!cancelled) {
          setPhotoLoading(false);
        }
      }
    };

    void loadPhoto();

    return () => {
      cancelled = true;

      if (objectUrl) {
        URL.revokeObjectURL(objectUrl);
      }
    };
  }, [profile.profilePhotoUrl]);

  // UPDATE PROFILE
  const handleProfileUpdate = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setProfileMessage(null);

    if (!firstName.trim() || !lastName.trim()) {
      setProfileMessage({
        type: "error",
        text: "First name and last name are required.",
      });
      return;
    }

    setProfileLoading(true);

    try {
      const updatedUser = await authApi.updateProfile({
        firstName: firstName.trim(),
        lastName: lastName.trim(),
      });

      setProfile(updatedUser);
      onUserUpdated(updatedUser);

      setProfileMessage({
        type: "success",
        text: "Your profile was updated successfully.",
      });
    } catch (error) {
      setProfileMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Unable to update profile.",
      });
    } finally {
      setProfileLoading(false);
    }
  };

  // UPLOAD PROFILE PHOTO
  const handlePhotoUpload = async (
    event: React.ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];

    if (!file) return;

    setPhotoMessage(null);

    const allowedTypes = ["image/jpeg", "image/png"];

    if (!allowedTypes.includes(file.type)) {
      setPhotoMessage({
        type: "error",
        text: "Please select a JPG or PNG image.",
      });

      event.target.value = "";
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setPhotoMessage({
        type: "error",
        text: "Image size cannot exceed 5 MB.",
      });

      event.target.value = "";
      return;
    }

    setPhotoLoading(true);

    try {
      await authApi.uploadProfilePhoto(file);

      const updatedUser = await authApi.getProfile();

      setProfile(updatedUser);
      onUserUpdated(updatedUser);

      setPhotoMessage({
        type: "success",
        text: "Profile photo uploaded successfully.",
      });
    } catch (error) {
      setPhotoMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Unable to upload profile photo.",
      });
    } finally {
      setPhotoLoading(false);
      event.target.value = "";
    }
  };

  // CHANGE PASSWORD
  const handlePasswordChange = async (
    event: React.FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    setPasswordMessage(null);

    if (newPassword.length < 8) {
      setPasswordMessage({
        type: "error",
        text: "New password must contain at least 8 characters.",
      });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPasswordMessage({
        type: "error",
        text: "New password and confirmation do not match.",
      });
      return;
    }

    setPasswordLoading(true);

    try {
      await authApi.changePassword({
        currentPassword,
        newPassword,
        confirmNewPassword: confirmPassword,
      });

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");

      setPasswordMessage({
        type: "success",
        text: "Password changed successfully.",
      });
    } catch (error) {
      setPasswordMessage({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Unable to change password.",
      });
    } finally {
      setPasswordLoading(false);
    }
  };

  const roleLabel = profile.role.replaceAll("_", " ");

  return (
    <div className="settings-page">

      {/* PROFILE */}
      <section className="settings-card">
        <div className="settings-card-header">
          <UserRound size={21} />

          <div>
            <h2>Profile Information</h2>
            <p>Manage your personal account information.</p>
          </div>
        </div>

        <div className="settings-profile">
          <div className="settings-avatar">
            {photoUrl ? (
              <img src={photoUrl} alt="Profile" />
            ) : (
              <UserRound size={34} />
            )}

            {photoLoading && (
              <div className="settings-avatar-loading">
                <LoaderCircle size={18} />
              </div>
            )}
          </div>

          <div className="settings-profile-info">
            <h3>{profile.fullName}</h3>
            <p>{roleLabel}</p>

            <button
              type="button"
              className="settings-photo-button"
              onClick={() => fileInputRef.current?.click()}
              disabled={photoLoading}
            >
              <Camera size={16} />
              {photoLoading ? "Uploading..." : "Change photo"}
            </button>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/jpeg,image/png"
              hidden
              onChange={handlePhotoUpload}
            />
          </div>
        </div>

        {photoMessage && (
          <div className={`settings-message ${photoMessage.type}`}>
            {photoMessage.type === "success" ? (
              <CheckCircle2 size={17} />
            ) : (
              <AlertCircle size={17} />
            )}
            {photoMessage.text}
          </div>
        )}

        <form onSubmit={handleProfileUpdate}>
          <div className="settings-form-grid">
            <label className="settings-field">
              <span>First Name</span>
              <input
                type="text"
                value={firstName}
                maxLength={50}
                onChange={(event) => setFirstName(event.target.value)}
                placeholder="Enter first name"
                required
              />
            </label>

            <label className="settings-field">
              <span>Last Name</span>
              <input
                type="text"
                value={lastName}
                maxLength={50}
                onChange={(event) => setLastName(event.target.value)}
                placeholder="Enter last name"
                required
              />
            </label>

            <label className="settings-field settings-field-full">
              <span>Email Address</span>

              <div className="settings-input-icon">
                <Mail size={17} />
                <input
                  type="email"
                  value={profile.email}
                  readOnly
                />
              </div>

              <small>Email address cannot be changed here.</small>
            </label>
          </div>

          {profileMessage && (
            <div className={`settings-message ${profileMessage.type}`}>
              {profileMessage.type === "success" ? (
                <CheckCircle2 size={17} />
              ) : (
                <AlertCircle size={17} />
              )}
              {profileMessage.text}
            </div>
          )}

          <button
            type="submit"
            className="settings-primary-button"
            disabled={profileLoading}
          >
            {profileLoading ? (
              <LoaderCircle size={17} className="settings-spinner" />
            ) : (
              <Save size={17} />
            )}
            Save Profile
          </button>
        </form>
      </section>

      {/* SECURITY */}
      <section className="settings-card">
        <div className="settings-card-header">
          <LockKeyhole size={21} />

          <div>
            <h2>Security</h2>
            <p>Keep your account secure by updating your password.</p>
          </div>
        </div>

        <form onSubmit={handlePasswordChange}>
          <div className="settings-form-grid">
            <label className="settings-field settings-field-full">
              <span>Current Password</span>

              <div className="settings-input-icon">
                <input
                  type={showCurrentPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(event) =>
                    setCurrentPassword(event.target.value)
                  }
                  placeholder="Enter current password"
                  autoComplete="current-password"
                  required
                />

                <button
                  type="button"
                  onClick={() =>
                    setShowCurrentPassword(!showCurrentPassword)
                  }
                  aria-label="Toggle current password visibility"
                >
                  {showCurrentPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </label>

            <label className="settings-field">
              <span>New Password</span>

              <div className="settings-input-icon">
                <input
                  type={showNewPassword ? "text" : "password"}
                  value={newPassword}
                  onChange={(event) =>
                    setNewPassword(event.target.value)
                  }
                  placeholder="Enter new password"
                  autoComplete="new-password"
                  minLength={8}
                  required
                />

                <button
                  type="button"
                  onClick={() => setShowNewPassword(!showNewPassword)}
                  aria-label="Toggle new password visibility"
                >
                  {showNewPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </label>

            <label className="settings-field">
              <span>Confirm New Password</span>

              <input
                type="password"
                value={confirmPassword}
                onChange={(event) =>
                  setConfirmPassword(event.target.value)
                }
                placeholder="Confirm new password"
                autoComplete="new-password"
                minLength={8}
                required
              />
            </label>
          </div>

          {passwordMessage && (
            <div className={`settings-message ${passwordMessage.type}`}>
              {passwordMessage.type === "success" ? (
                <CheckCircle2 size={17} />
              ) : (
                <AlertCircle size={17} />
              )}
              {passwordMessage.text}
            </div>
          )}

          <button
            type="submit"
            className="settings-primary-button"
            disabled={passwordLoading}
          >
            {passwordLoading ? (
              <LoaderCircle size={17} className="settings-spinner" />
            ) : (
              <LockKeyhole size={17} />
            )}
            Update Password
          </button>
        </form>
      </section>

      {/* APPEARANCE */}
      <section className="settings-card">
        <div className="settings-card-header">
          <Palette size={21} />

          <div>
            <h2>Appearance</h2>
            <p>Choose your preferred application appearance.</p>
          </div>
        </div>

        <div className="settings-theme-options">
          <button
            type="button"
            className={theme === "light" ? "selected" : ""}
            onClick={() => onThemeChange("light")}
            aria-pressed={theme === "light"}
          >
            Light Mode
          </button>

          <button
            type="button"
            className={theme === "dark" ? "selected" : ""}
            onClick={() => onThemeChange("dark")}
            aria-pressed={theme === "dark"}
          >
            Dark Mode
          </button>
        </div>
      </section>

      {/* ACCOUNT DETAILS */}
      <section className="settings-card">
        <div className="settings-card-header">
          <ShieldCheck size={21} />

          <div>
            <h2>Account Details</h2>
            <p>Your account access and registration information.</p>
          </div>
        </div>

        <div className="settings-account-grid">
          <div className="settings-account-item">
            <span>Account Role</span>
            <strong>{roleLabel}</strong>
          </div>

          <div className="settings-account-item">
            <span>Account Status</span>
            <strong
              className={
                profile.enabled ? "status-active" : "status-disabled"
              }
            >
              {profile.enabled ? "Active" : "Disabled"}
            </strong>
          </div>

          <div className="settings-account-item">
            <span>Account ID</span>
            <strong>#{profile.id}</strong>
          </div>

          <div className="settings-account-item">
            <span>Member Since</span>
            <strong>
              {new Date(profile.createdAt).toLocaleDateString()}
            </strong>
          </div>
        </div>
      </section>
    </div>
  );
}

export default SettingsPage;
