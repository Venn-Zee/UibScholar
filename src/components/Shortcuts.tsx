import { useRouter } from "expo-router";
import { BookOpen, FileText, GraduationCap, UserSearch } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";
import { useT } from "@/src/context/language";

export function Shortcuts() {
  const router = useRouter();
  const { t } = useT();

  const items = [
    { label: "Semua Penelitian", Icon: FileText, onPress: () => router.push("/explore") },
    { label: "Peneliti", Icon: UserSearch, onPress: () => router.push("/peneliti") },
    { label: "Program Studi", Icon: GraduationCap, onPress: () => router.push("/program-studi") },
    { label: "Daftar Jurnal", Icon: BookOpen, onPress: () => router.push("/jurnal" as never) },
  ];

  return (
    <View>
      <Text className="mb-3 mt-6 font-poppins-bold text-lg text-primary">{t("Pintasan")}</Text>
      <View className="flex-row justify-between gap-2">
        {items.map(({ label, Icon, onPress }) => (
          <Pressable key={label} onPress={onPress} className="flex-1 items-center active:opacity-80">
            <View className="h-16 w-16 items-center justify-center rounded-2xl border border-line bg-white">
              <Icon size={28} color="#1F3F6E" />
            </View>
            <Text className="mt-1.5 text-center font-poppins text-[11px] text-primary">{t(label)}</Text>
          </Pressable>
        ))}
      </View>
    </View>
  );
}
