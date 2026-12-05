import { redirect } from "next/navigation";

export default async function LegacyAuthRedirect({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (slug === "sign-up") {
    redirect("/auth/sign-up");
  }
  redirect("/auth/sign-in");
}
