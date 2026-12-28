import { redirect } from "next/navigation";
import { currentUser } from "@/auth";
import ProfileForm from "@/components/ProfileForm";

export default async function Profile() {
  const user = await currentUser();
  if (!user) redirect("/");
  return (
    <ProfileForm
      initial={{ name: user.name, email: user.email, linkedin: user.linkedin ?? "", github: user.github ?? "", portfolio: user.portfolio ?? "" }}
    />
  );
}
