"use client"; // runs in the browser

// One profile form for every role. The email and role cannot be edited.
import { useEffect, useState } from "react"; // state and effects
import { useRouter } from "next/navigation"; // used to refresh the page after save
import { getProfile, updateProfile } from "@/lib/api/profile"; // your existing API functions
import { uploadToImgbb } from "@/lib/imgbb"; // uploads a photo and returns a link
import { getErrorMessage } from "@/lib/utils"; // turns any error into text

// Style for editable inputs: dark glass look with an orange focus ring
const inputClass =
  "w-full rounded-lg border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder:text-white/40 outline-none transition focus:border-orange-500 focus:ring-2 focus:ring-orange-500/30";

// Style for locked inputs (email, role): dim text, so it is readable but clearly locked
const lockedClass =
  "w-full cursor-not-allowed rounded-lg border border-white/5 bg-white/[0.03] px-4 py-3 text-sm text-white/50 outline-none";

// Badge color for each role
const roleColors: Record<string, string> = {
  admin: "border-red-500/30 bg-red-500/15 text-red-400",
  owner: "border-orange-500/30 bg-orange-500/15 text-orange-400",
  customer: "border-blue-500/30 bg-blue-500/15 text-blue-400",
};

export default function ProfileForm() {
  const router = useRouter();

  // Form values
  const [name, setName] = useState("");
  const [image, setImage] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");

  // Read-only info
  const [email, setEmail] = useState("");
  const [role, setRole] = useState("");

  // Page status
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [failedSrc, setFailedSrc] = useState(""); // remembers which photo link failed to load

  // Load the profile once and fill the form
  useEffect(() => {
    getProfile()
      .then((p) => {
        setName(p.name ?? "");
        setImage(p.image ?? "");
        setPhone(p.phone ?? "");
        setAddress(p.address ?? "");
        setEmail(p.email);
        setRole(p.role);
      })
      .catch((e) => setError(getErrorMessage(e, "Failed to load profile")))
      .finally(() => setLoading(false));
  }, []);

  // Upload a new photo to imgbb and keep the link
  async function handleFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setError("");
    try {
      setImage(await uploadToImgbb(file));
    } catch (err) {
      setError(getErrorMessage(err, "Photo upload failed"));
    } finally {
      setUploading(false);
    }
  }

  // Save to the server
  async function handleSubmit(e: React.SyntheticEvent) {
    e.preventDefault();
    setMessage("");
    setError("");
    setSaving(true);

    try {
      await updateProfile({
        name: name.trim(),
        image: image.trim(),
        phone: phone.trim(),
        address: address.trim(),
      });
      setMessage("Profile updated");
      router.refresh(); // refresh server parts of the page
    } catch (err) {
      setError(getErrorMessage(err, "Failed to update profile"));
    } finally {
      setSaving(false);
    }
  }

  // Simple loading skeleton while the profile loads
  if (loading) {
    return <div className="h-96 max-w-2xl animate-pulse rounded-2xl bg-white/5" />;
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="max-w-2xl overflow-hidden rounded-2xl border border-white/10 bg-neutral-900/60 shadow-xl"
    >
      {/* Orange banner on top of the card */}
      <div className="h-24 bg-gradient-to-r from-orange-600 to-orange-400" />

      <div className="px-6 pb-8 sm:px-8">
        {/* Avatar, name, role badge and upload button */}
        <div className="-mt-12 flex flex-wrap items-end gap-4">
          {/* Photo, or the first letter if there is no photo or it is broken */}
          {image && failedSrc !== image ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={image}
              alt={name}
              onError={() => setFailedSrc(image)} // remember this link failed, then show the letter circle
              className="h-24 w-24 rounded-full object-cover ring-4 ring-neutral-900"
            />
          ) : (
            <div className="flex h-24 w-24 items-center justify-center rounded-full bg-orange-500 text-3xl font-bold text-white ring-4 ring-neutral-900">
              {name?.[0]?.toUpperCase() || "?"}
            </div>
          )}

          {/* Name and role badge */}
          <div className="space-y-1 pb-1">
            <p className="text-xl font-semibold text-white">{name || "Your name"}</p>
            <span
              className={`inline-block rounded-full border px-3 py-0.5 text-xs font-semibold capitalize ${
                roleColors[role] || roleColors.customer
              }`}
            >
              {role}
            </span>
          </div>

          {/* Upload button (the real file input is hidden) */}
          <label className="ml-auto cursor-pointer rounded-lg border border-white/15 px-4 py-2 text-sm font-medium text-white transition hover:bg-white/10">
            {uploading ? "Uploading..." : "Change photo"}
            <input
              type="file"
              accept="image/*"
              onChange={handleFile}
              disabled={uploading}
              className="hidden"
            />
          </label>
        </div>

        {/* Form fields: 2 columns on big screens, 1 column on phones */}
        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          {/* Read-only fields */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-white/80">Email</span>
            <input value={email} disabled className={lockedClass} />
            <span className="mt-1 block text-xs text-white/40">Email cannot be changed</span>
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-white/80">Role</span>
            <input value={role} disabled className={`${lockedClass} capitalize`} />
          </label>

          {/* Editable fields */}
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-white/80">Full name</span>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={inputClass}
              required
            />
          </label>
          <label className="block">
            <span className="mb-2 block text-sm font-medium text-white/80">Phone</span>
            <input
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="01XXXXXXXXX"
              className={inputClass}
            />
          </label>
          <label className="block sm:col-span-2">
            <span className="mb-2 block text-sm font-medium text-white/80">Address</span>
            <textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={3}
              placeholder="House, road, area, city"
              className={inputClass}
            />
          </label>
        </div>

        {/* Error and success messages */}
        {error && (
          <p role="alert" className="mt-5 rounded-lg border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-400">
            {error}
          </p>
        )}
        {message && (
          <p role="status" className="mt-5 rounded-lg border border-green-500/30 bg-green-500/10 px-4 py-3 text-sm text-green-400">
            {message}
          </p>
        )}

        {/* Save button */}
        <button
          type="submit"
          disabled={saving || uploading}
          className="mt-6 w-full rounded-lg bg-orange-500 px-6 py-3 text-sm font-semibold text-white transition hover:bg-orange-600 disabled:opacity-50 sm:w-auto"
        >
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}