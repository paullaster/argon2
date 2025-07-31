import AuthLayout from "@/app/auth/AuthLayout";
import LoginClient from "@/app/auth/login/LoginClient";

export const metadata = {
  title: "Login - Médecins Sans Frontières",
};

export default function Page() {
  return (
    <AuthLayout>
      <LoginClient />
    </AuthLayout>
  );
}
