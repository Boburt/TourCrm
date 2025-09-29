"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useTranslations } from "next-intl";
import { LoginForm } from "@/components/forms/login-form";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { loginAction } from "@/app/actions/auth.actions";
import { useAuthStore } from "@/lib/stores/auth.store";
import { setAuthCookie } from "@/lib/auth-cookies";
import { toast } from "sonner";
import type { LoginFormData } from "@/lib/schemas/auth.schema";

export default function LoginPage() {
  const [isLoading, setIsLoading] = useState(false);
  const router = useRouter();
  const t = useTranslations("auth");
  const login = useAuthStore((state) => state.login);

  const handleLogin = async (data: LoginFormData) => {
    setIsLoading(true);

    try {
      const result = await loginAction(data);

      if (result.success && result.data) {
        login(result.data.user);
        setAuthCookie(result.data.token);
        toast.success(t("loginSuccess") || "Login successful!");
        router.push("/");
        router.refresh();
      } else {
        toast.error(result.error || t("loginError") || "Login failed");
      }
    } catch (error) {
      toast.error(t("loginError") || "An error occurred during login");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-slate-950 dark:via-slate-900 dark:to-slate-950 p-4">
      <Card className="w-full max-w-md shadow-xl border-0 bg-white/80 dark:bg-slate-900/80 backdrop-blur-sm">
        <CardHeader className="space-y-2 pb-6">
          <CardTitle className="text-3xl font-bold text-center bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            {t("loginTitle") || "Вход в систему"}
          </CardTitle>
          <CardDescription className="text-center text-base text-slate-600 dark:text-slate-400">
            {t("loginDescription") || "Введите ваши данные для входа"}
          </CardDescription>
        </CardHeader>
        <CardContent className="pb-8">
          <LoginForm onSubmit={handleLogin} isLoading={isLoading} />

          <div className="mt-6 pt-4 border-t border-slate-200 dark:border-slate-700 text-sm text-center text-slate-500 dark:text-slate-400 space-y-1">
            <p className="font-semibold text-slate-700 dark:text-slate-300">
              {t("demoAccounts")}:
            </p>
            <p className="text-xs">{t("adminAccount")}</p>
            <p className="text-xs">{t("passwordAny")}</p>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
