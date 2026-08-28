import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/components/AuthCard";

export const metadata: Metadata = { title: "Iniciar sesión" };

export default function LoginPage() {
  return <AuthCard mode="login" />;
}
