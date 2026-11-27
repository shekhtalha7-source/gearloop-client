// Profile page. The form is shared by all roles.
import ProfileForm from "@/components/ProfileForm";

export default function ProfilePage() {
  return (
    <div className="p-6">
      <h1 className="mb-6 text-2xl font-bold">My Profile</h1>
      <ProfileForm />
    </div>
  );
}