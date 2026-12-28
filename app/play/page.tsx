import { redirect } from "next/navigation";
import { currentUser } from "@/auth";
import Arena from "@/components/Arena";

export default async function Play() {
  if (!(await currentUser())) redirect("/");
  return <Arena />;
}
