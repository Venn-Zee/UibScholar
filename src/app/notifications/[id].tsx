import { ResearchCard } from "@/src/components/ResearchCard";
import { Button } from "@/src/components/ui/Button";
import { ScreenHeader } from "@/src/components/ui/ScreenHeader";
import { useT } from "@/src/context/language";
import { useSaved } from "@/src/context/saved";
import { notifications } from "@/src/data/notifications";
import { researches } from "@/src/data/research";
import { useLocalSearchParams, useRouter } from "expo-router";
import { Check, Plus } from "lucide-react-native";
import { ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function NotificationDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t } = useT();
  const { saved, toggleSave } = useSaved();

  const notif = notifications.find((n) => n.id === id);
  const research = researches.find((r) => r.id === notif?.researchId);

  if (!notif || !research) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <ScreenHeader title={t("Detail Notifikasi")} />
        <Text className="mt-10 text-center font-poppins text-sm text-muted">{t("Notifikasi tidak ditemukan.")}</Text>
      </SafeAreaView>
    );
  }

  const verified = notif.kind === "verified";
  const openResearch = () => router.push({ pathname: "/paper/[id]", params: { id: research.id } });

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScreenHeader title={t("Detail Notifikasi")} />
      <ScrollView contentContainerClassName="items-center px-5 pb-10">
        <View className={`mt-6 h-28 w-28 items-center justify-center rounded-full ${verified ? "bg-success" : "bg-info"}`}>
          {verified ? <Check size={64} color="#fff" strokeWidth={3} /> : <Plus size={64} color="#fff" strokeWidth={3} />}
        </View>
        <Text className="mt-5 text-center font-poppins-bold text-2xl text-black">{t(notif.title)}</Text>
        <Text className="mt-1 font-poppins text-sm text-muted">{t(notif.datetime)}</Text>

        <View className="mt-6 w-full rounded-2xl bg-[#F1F1F6] p-4">
          <Text className="font-poppins text-sm leading-6 text-primary">{t(notif.body)}</Text>
          {verified && (
            <Text className="mt-3 font-poppins text-sm leading-6 text-primary">
              {t("Penelitian ini sekarang telah tersedia dan dapat ditemukan melalui UIBScholar.")}
            </Text>
          )}
        </View>

        <View className="mt-6 w-full">
          <ResearchCard
            item={research}
            saved={saved.includes(research.id)}
            onToggleSave={() => toggleSave(research.id)}
            onPress={openResearch}
          />
        </View>

        <View className="mt-6 w-full">
          <Button label={t("Lihat Penelitian")} onPress={openResearch} />
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
