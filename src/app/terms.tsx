import { ScreenHeader } from "@/src/components/ui/ScreenHeader";
import { useT } from "@/src/context/language";
import { ScrollView, Text } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Terms() {
  const { t } = useT();

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScreenHeader title={t("Syarat & Ketentuan")} />
      <ScrollView contentContainerClassName="px-5 pb-10">
        {/* TODO: ganti dengan teks resmi dari pihak UIB / LPPM. */}
        <Text className="font-poppins text-sm leading-6 text-muted">
          {t("Teks Syarat & Ketentuan resmi menunggu dari pihak UIB / LPPM.")}
          {"\n\n"}
          {t("Gambaran prinsip yang sudah disepakati di aplikasi:")}
          {"\n"}• {t("UIBScholar menyimpan metadata penelitian dan tautan ke halaman jurnal, bukan file PDF.")}
          {"\n"}• {t("Penelitian ditampilkan sebagai Terverifikasi setelah tautan dan metadata diperiksa admin.")}
          {"\n"}• {t("Pengguna bertanggung jawab atas kebenaran data yang diajukan.")}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
