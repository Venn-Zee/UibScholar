import { tr, useT } from "@/src/context/language";
import { showAlert } from "@/src/lib/alert";
import { supabase } from "@/src/lib/supabase";
import { Role, parseRole } from "@/src/types/user";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useRef, useState } from "react";
import { ActivityIndicator, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function AuthCallback() {
  const router = useRouter();
  const { t } = useT();
  const params = useLocalSearchParams<{ token_hash?: string; type?: string; role?: string; error_description?: string }>();
  const handled = useRef(false);
  const [message, setMessage] = useState("Memverifikasi email...");

  useEffect(() => {
    if (handled.current) return;
    handled.current = true;
    (async () => {
      const role: Role = parseRole(params.role);
      if (params.error_description) {
        setMessage("Verifikasi gagal.");
        showAlert(tr("Verifikasi gagal"), String(params.error_description), {
          onOk: () => router.replace({ pathname: "/login", params: { role } }),
        });
        return;
      }
      if (params.token_hash && params.type) {
        const { error } = await supabase.auth.verifyOtp({
          token_hash: String(params.token_hash),
          type: params.type as "signup",
        });
        if (error) {
          setMessage("Tautan verifikasi tidak valid atau sudah digunakan.");
          showAlert(tr("Verifikasi gagal"), error.message, {
            okLabel: tr("Ke Halaman Masuk"),
            onOk: () => router.replace({ pathname: "/login", params: { role } }),
          });
          return;
        }
      }
      setMessage("Email berhasil diverifikasi. Mengarahkan ke halaman masuk...");
      await supabase.auth.signOut();
      router.replace({ pathname: "/login", params: { role } });
    })();
  }, [params.token_hash, params.type, params.role, params.error_description, router]);

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <View className="flex-1 items-center justify-center px-8">
        <ActivityIndicator size="large" />
        <Text className="mt-5 text-center font-poppins-medium text-base text-primary">{t(message)}</Text>
      </View>
    </SafeAreaView>
  );
}
