import ForgotPasswordClient from "@/app/auth/password/forgot/ForgotPasswordClient";
import AuthLayout from "@/app/auth/AuthLayout";

export const metadata = {
  title: "Forgot Password - Médecins Sans Frontières",
};

export default function Page() {
  return (
    <AuthLayout>
      <ForgotPasswordClient />
    </AuthLayout>
  );
}
