import { JournalFilterFields } from "@/src/components/JournalFilterFields";
import { ScreenHeader } from "@/src/components/ui/ScreenHeader";
import { useFilters } from "@/src/context/filters";
import { useT } from "@/src/context/language";
import { emptyJournalFilters, JournalFilters } from "@/src/lib/journals";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FilterJurnalScreen() {
  const router = useRouter();
  const { t } = useT();
  const { journalFilters, setJournalFilters } = useFilters();
  const [draft, setDraft] = useState<JournalFilters>(journalFilters);
  const patch = (p: Partial<JournalFilters>) => setDraft((d) => ({ ...d, ...p }));

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScreenHeader title={t("Filter Jurnal")} />
      <ScrollView contentContainerClassName="gap-5 px-5 pb-8" keyboardShouldPersistTaps="handled">
        <JournalFilterFields draft={draft} onPatch={patch} />

        <View className="mt-2 flex-row gap-3">
          <Pressable
            onPress={() => setDraft(emptyJournalFilters)}
            className="h-12 flex-1 items-center justify-center rounded-lg border border-field bg-white active:opacity-80"
          >
            <Text className="font-poppins-semibold text-base text-black">{t("Atur Ulang")}</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setJournalFilters(draft);
              router.back();
            }}
            className="h-12 flex-[1.4] items-center justify-center rounded-lg bg-primary active:opacity-80"
          >
            <Text className="font-poppins-semibold text-base text-white">{t("Terapkan")}</Text>
          </Pressable>
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}
