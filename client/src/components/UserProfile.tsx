import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { updateProfileSchema } from "shared";
import type { UpdateProfileRequest, User } from "shared";
import { useAuth } from "../contexts/AuthContext";
import { Button } from "./ui/button";

interface UserProfileProps {
  user: User;
}

export function UserProfile({ user }: UserProfileProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState<string>("");
  const { updateProfile, logout, isLoading } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<UpdateProfileRequest>({
    resolver: zodResolver(updateProfileSchema),
    defaultValues: {
      firstName: user.firstName,
      lastName: user.lastName,
      phone: user.phone || "",
      dateOfBirth: user.dateOfBirth || "",
      gender: user.gender,
      bio: user.bio || "",
      website: user.website || "",
      location: {
        street: user.location?.street || "",
        city: user.location?.city || "",
        state: user.location?.state || "",
        country: user.location?.country || "",
        zipCode: user.location?.zipCode || "",
      },
      socialProfiles: {
        facebook: user.socialProfiles?.facebook || "",
        twitter: user.socialProfiles?.twitter || "",
        linkedin: user.socialProfiles?.linkedin || "",
        instagram: user.socialProfiles?.instagram || "",
        github: user.socialProfiles?.github || "",
      },
      preferences: {
        theme: user.preferences?.theme || "system",
        language: user.preferences?.language || "en",
        timezone: user.preferences?.timezone || "UTC",
        notifications: {
          email: user.preferences?.notifications?.email ?? true,
          push: user.preferences?.notifications?.push ?? true,
          sms: user.preferences?.notifications?.sms ?? false,
        },
      },
    },
  });

  const onSubmit = async (data: UpdateProfileRequest) => {
    try {
      setError("");
      setSuccess("");
      await updateProfile(data);
      setSuccess("Profile updated successfully!");
      setIsEditing(false);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Update failed");
    }
  };

  const handleCancel = () => {
    reset();
    setIsEditing(false);
    setError("");
    setSuccess("");
  };

  if (!isEditing) {
    return (
      <div className="max-w-4xl mx-auto p-6 bg-zinc-950 border border-zinc-800 rounded-xl shadow-lg">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-2xl font-bold text-white">User Profile</h2>
          <div className="space-x-2">
            <Button
              onClick={() => setIsEditing(true)}
              className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors border border-blue-500"
            >
              Edit Profile
            </Button>
          </div>
        </div>

        {success && (
          <div className="mb-4 p-4 bg-green-950 border border-green-800 text-green-300 rounded-lg">
            {success}
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-6">
            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
              <h3 className="text-lg font-medium text-white mb-4">
                Basic Information
              </h3>
              <div className="space-y-3">
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">Name:</span>{" "}
                  {user.firstName} {user.lastName}
                </p>
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">Username:</span>{" "}
                  {user.username}
                </p>
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">Email:</span>{" "}
                  {user.email}
                </p>
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">Phone:</span>{" "}
                  {user.phone || "Not provided"}
                </p>
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">
                    Date of Birth:
                  </span>{" "}
                  {user.dateOfBirth || "Not provided"}
                </p>
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">Gender:</span>{" "}
                  {user.gender || "Not provided"}
                </p>
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">Role:</span>{" "}
                  {user.role}
                </p>
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">Status:</span>{" "}
                  {user.status}
                </p>
              </div>
            </div>

            {user.bio && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
                <h3 className="text-lg font-medium text-white mb-3">Bio</h3>
                <p className="text-zinc-300">{user.bio}</p>
              </div>
            )}

            {user.website && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
                <h3 className="text-lg font-medium text-white mb-3">Website</h3>
                <a
                  href={user.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-400 hover:text-blue-300 transition-colors"
                >
                  {user.website}
                </a>
              </div>
            )}
          </div>

          <div className="space-y-6">
            {user.location && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
                <h3 className="text-lg font-medium text-white mb-4">
                  Location
                </h3>
                <div className="space-y-3">
                  {user.location.street && (
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">Street:</span>{" "}
                      {user.location.street}
                    </p>
                  )}
                  {user.location.city && (
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">City:</span>{" "}
                      {user.location.city}
                    </p>
                  )}
                  {user.location.state && (
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">State:</span>{" "}
                      {user.location.state}
                    </p>
                  )}
                  {user.location.country && (
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">
                        Country:
                      </span>{" "}
                      {user.location.country}
                    </p>
                  )}
                  {user.location.zipCode && (
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">
                        Zip Code:
                      </span>{" "}
                      {user.location.zipCode}
                    </p>
                  )}
                </div>
              </div>
            )}

            {user.socialProfiles && (
              <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
                <h3 className="text-lg font-medium text-white mb-4">
                  Social Profiles
                </h3>
                <div className="space-y-3">
                  {user.socialProfiles.facebook && (
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">
                        Facebook:
                      </span>{" "}
                      <a
                        href={user.socialProfiles.facebook}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        View Profile
                      </a>
                    </p>
                  )}
                  {user.socialProfiles.twitter && (
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">
                        Twitter:
                      </span>{" "}
                      <a
                        href={user.socialProfiles.twitter}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        View Profile
                      </a>
                    </p>
                  )}
                  {user.socialProfiles.linkedin && (
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">
                        LinkedIn:
                      </span>{" "}
                      <a
                        href={user.socialProfiles.linkedin}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        View Profile
                      </a>
                    </p>
                  )}
                  {user.socialProfiles.instagram && (
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">
                        Instagram:
                      </span>{" "}
                      <a
                        href={user.socialProfiles.instagram}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        View Profile
                      </a>
                    </p>
                  )}
                  {user.socialProfiles.github && (
                    <p className="text-zinc-300">
                      <span className="font-medium text-zinc-100">GitHub:</span>{" "}
                      <a
                        href={user.socialProfiles.github}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-blue-400 hover:text-blue-300 transition-colors"
                      >
                        View Profile
                      </a>
                    </p>
                  )}
                </div>
              </div>
            )}

            <div className="bg-zinc-900 border border-zinc-800 rounded-lg p-4">
              <h3 className="text-lg font-medium text-white mb-4">
                Account Information
              </h3>
              <div className="space-y-3">
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">
                    Email Verified:
                  </span>{" "}
                  <span
                    className={
                      user.emailVerified ? "text-green-400" : "text-red-400"
                    }
                  >
                    {user.emailVerified ? "Yes" : "No"}
                  </span>
                </p>
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">
                    Phone Verified:
                  </span>{" "}
                  <span
                    className={
                      user.phoneVerified ? "text-green-400" : "text-red-400"
                    }
                  >
                    {user.phoneVerified ? "Yes" : "No"}
                  </span>
                </p>
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">
                    Two-Factor Enabled:
                  </span>{" "}
                  <span
                    className={
                      user.twoFactorEnabled ? "text-green-400" : "text-red-400"
                    }
                  >
                    {user.twoFactorEnabled ? "Yes" : "No"}
                  </span>
                </p>
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">Last Login:</span>{" "}
                  {user.lastLogin
                    ? new Date(user.lastLogin).toLocaleString()
                    : "Never"}
                </p>
                <p className="text-zinc-300">
                  <span className="font-medium text-zinc-100">
                    Member Since:
                  </span>{" "}
                  {new Date(user.createdAt).toLocaleDateString()}
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto p-6 bg-zinc-950 border border-zinc-800 rounded-xl shadow-lg">
      <div className="flex justify-between items-center mb-6">
        <h2 className="text-2xl font-bold text-white">Edit Profile</h2>
        <div className="space-x-2">
          <Button
            onClick={handleCancel}
            variant="outline"
            className="px-4 py-2 border border-zinc-700 text-zinc-300 rounded-lg hover:bg-zinc-800 bg-zinc-900 transition-colors"
          >
            Cancel
          </Button>
        </div>
      </div>

      {error && (
        <div className="mb-4 p-4 bg-red-950 border border-red-800 text-red-300 rounded-lg">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white">
              Basic Information
            </h3>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="firstName"
                  className="block text-sm font-medium text-zinc-300 mb-2"
                >
                  First Name
                </label>
                <input
                  {...register("firstName")}
                  type="text"
                  id="firstName"
                  className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                {errors.firstName && (
                  <p className="mt-1 text-sm text-red-400">
                    {errors.firstName.message}
                  </p>
                )}
              </div>

              <div>
                <label
                  htmlFor="lastName"
                  className="block text-sm font-medium text-zinc-300 mb-2"
                >
                  Last Name
                </label>
                <input
                  {...register("lastName")}
                  type="text"
                  id="lastName"
                  className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
                {errors.lastName && (
                  <p className="mt-1 text-sm text-red-400">
                    {errors.lastName.message}
                  </p>
                )}
              </div>
            </div>

            <div>
              <label
                htmlFor="phone"
                className="block text-sm font-medium text-zinc-300 mb-2"
              >
                Phone
              </label>
              <input
                {...register("phone")}
                type="tel"
                id="phone"
                className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {errors.phone && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.phone.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="dateOfBirth"
                className="block text-sm font-medium text-zinc-300 mb-2"
              >
                Date of Birth
              </label>
              <input
                {...register("dateOfBirth")}
                type="date"
                id="dateOfBirth"
                className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
              {errors.dateOfBirth && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.dateOfBirth.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="gender"
                className="block text-sm font-medium text-zinc-300 mb-2"
              >
                Gender
              </label>
              <select
                {...register("gender")}
                id="gender"
                className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              >
                <option value="">Select gender</option>
                <option value="male">Male</option>
                <option value="female">Female</option>
                <option value="other">Other</option>
                <option value="prefer-not-to-say">Prefer not to say</option>
              </select>
              {errors.gender && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.gender.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="bio"
                className="block text-sm font-medium text-zinc-300 mb-2"
              >
                Bio
              </label>
              <textarea
                {...register("bio")}
                id="bio"
                rows={3}
                className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all resize-none"
                placeholder="Tell us about yourself..."
              />
              {errors.bio && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.bio.message}
                </p>
              )}
            </div>

            <div>
              <label
                htmlFor="website"
                className="block text-sm font-medium text-zinc-300 mb-2"
              >
                Website
              </label>
              <input
                {...register("website")}
                type="url"
                id="website"
                className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="https://example.com"
              />
              {errors.website && (
                <p className="mt-1 text-sm text-red-400">
                  {errors.website.message}
                </p>
              )}
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="text-lg font-medium text-white">Location</h3>

            <div>
              <label
                htmlFor="location.street"
                className="block text-sm font-medium text-zinc-300 mb-2"
              >
                Street Address
              </label>
              <input
                {...register("location.street")}
                type="text"
                id="location.street"
                className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="location.city"
                  className="block text-sm font-medium text-zinc-300 mb-2"
                >
                  City
                </label>
                <input
                  {...register("location.city")}
                  type="text"
                  id="location.city"
                  className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="location.state"
                  className="block text-sm font-medium text-zinc-300 mb-2"
                >
                  State
                </label>
                <input
                  {...register("location.state")}
                  type="text"
                  id="location.state"
                  className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label
                  htmlFor="location.country"
                  className="block text-sm font-medium text-zinc-300 mb-2"
                >
                  Country
                </label>
                <input
                  {...register("location.country")}
                  type="text"
                  id="location.country"
                  className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>

              <div>
                <label
                  htmlFor="location.zipCode"
                  className="block text-sm font-medium text-zinc-300 mb-2"
                >
                  Zip Code
                </label>
                <input
                  {...register("location.zipCode")}
                  type="text"
                  id="location.zipCode"
                  className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                />
              </div>
            </div>

            <h3 className="text-lg font-medium text-white mt-6">
              Social Profiles
            </h3>

            <div>
              <label
                htmlFor="socialProfiles.facebook"
                className="block text-sm font-medium text-zinc-300 mb-2"
              >
                Facebook
              </label>
              <input
                {...register("socialProfiles.facebook")}
                type="url"
                id="socialProfiles.facebook"
                className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="https://facebook.com/username"
              />
            </div>

            <div>
              <label
                htmlFor="socialProfiles.twitter"
                className="block text-sm font-medium text-zinc-300 mb-2"
              >
                Twitter
              </label>
              <input
                {...register("socialProfiles.twitter")}
                type="url"
                id="socialProfiles.twitter"
                className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="https://twitter.com/username"
              />
            </div>

            <div>
              <label
                htmlFor="socialProfiles.linkedin"
                className="block text-sm font-medium text-zinc-300 mb-2"
              >
                LinkedIn
              </label>
              <input
                {...register("socialProfiles.linkedin")}
                type="url"
                id="socialProfiles.linkedin"
                className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="https://linkedin.com/in/username"
              />
            </div>

            <div>
              <label
                htmlFor="socialProfiles.github"
                className="block text-sm font-medium text-zinc-300 mb-2"
              >
                GitHub
              </label>
              <input
                {...register("socialProfiles.github")}
                type="url"
                id="socialProfiles.github"
                className="w-full px-3 py-2 border border-zinc-700 bg-zinc-900 text-white rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                placeholder="https://github.com/username"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-end space-x-4 pt-6 border-t border-zinc-800">
          <Button
            type="button"
            onClick={handleCancel}
            variant="outline"
            className="px-6 py-2 border border-zinc-700 text-zinc-300 rounded-lg hover:bg-zinc-800 bg-zinc-900 transition-colors"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isLoading}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 transition-colors border border-blue-500"
          >
            {isLoading ? "Saving..." : "Save Changes"}
          </Button>
        </div>
      </form>
    </div>
  );
}
