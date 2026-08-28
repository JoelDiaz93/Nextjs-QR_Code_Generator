import type { Metadata } from "next";
import { AuthCard } from "@/features/auth/components/AuthCard";

export const metadata: Metadata = { title: "Crear cuenta" };

export default function RegisterPage() {
  return <AuthCard mode="register" />;
}
