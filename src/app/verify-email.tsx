import { useT } from "@/src/context/language";
import { Button } from "@/src/components/ui/Button";
import { ScreenHeader } from "@/src/components/ui/ScreenHeader";
import { showAlert } from "@/src/lib/alert";
import { supabase } from "@/src/lib/supabase";
import { Role, parseRole } from "@/src/types/user";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useState } from "react";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function VerifyEmail() {
  const router = useRouter();
  const { t } = useT();
  const params = useLocalSearchParams<{ email?: string; role?: string }>();
  const email = params.email ?? "";
  const role: Role = parseRole(params.role);
  const [sending, setSending] = useState(false);

  const resend = async () => {
    if (sending || !email) return;
    setSending(true);
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: "uibscholar://auth/callback?role=" + encodeURIComponent(role) },
    });
    setSending(false);
    showAlert(t(error ? "Gagal mengirim" : "Email dikirim"), error?.message ?? t("Tautan verifikasi baru telah dikirim."));
  };

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <ScreenHeader title={t("Verifikasi Email")} />
      <ScrollView contentContainerClassName="flex-grow items-center justify-center px-8 py-6" keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
        <Text className="mb-5 text-5xl">✉️</Text>
        <Text className="mb-3 text-center font-poppins-bold text-2xl text-primary">{t("Periksa email kamu")}</Text>
        <Text className="mb-2 text-center font-poppins text-sm text-muted">{t("Kami mengirim tautan verifikasi ke:")}</Text>
        <Text className="mb-6 text-center font-poppins-semibold text-base text-black">{email}</Text>
        <Text className="mb-8 text-center font-poppins text-sm text-muted">
          {t("Buka email tersebut, lalu tekan tautan Verifikasi Email. Setelah email terverifikasi, UIBScholar akan mengarahkan kamu ke halaman masuk sebagai {role}.", { role: t(role) })}
          {"\n\n"}{t("Periksa juga folder Spam jika email belum terlihat.")}
        </Text>
        <View className="w-full gap-3">
          <Button label={t("Kirim ulang email")} onPress={resend} loading={sending} disabled={sending} />
          <Button label={t("Kembali ke Halaman Masuk")} onPress={() => router.replace({ pathname: "/login", params: { role } })} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
