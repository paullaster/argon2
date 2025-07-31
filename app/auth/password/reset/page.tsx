import AuthLayout from "@/app/auth/AuthLayout";
import ResetPasswordClient from "@/app/auth/password/reset/ResetPasswordClient";

export const metadata = {
  title: "Forgot Password - Médecins Sans Frontières",
};

export default function Page() {
  return (
    <AuthLayout>
      <ResetPasswordClient />
    </AuthLayout>
  );
}
