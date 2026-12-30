"use client";

import ResetPasswordForm from "@/features/auth/components/ResetPassword";
import { Suspense } from "react";

const page = () => {
  return (
    <Suspense fallback={null}>
      <ResetPasswordForm />
    </Suspense>
  );
};

export default page;
