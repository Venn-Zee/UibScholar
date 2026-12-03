import { ArticleFilterFields } from "@/src/components/ArticleFilterFields";
import { ScreenHeader } from "@/src/components/ui/ScreenHeader";
import { useFilters } from "@/src/context/filters";
import { useT } from "@/src/context/language";
import { emptyFilters } from "@/src/lib/search";
import { Filters } from "@/src/types/research";
import { useRouter } from "expo-router";
import { useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function FilterScreen() {
  const router = useRouter();
  const { t } = useT();
  const { filters, setFilters } = useFilters();
  const [draft, setDraft] = useState<Filters>(filters);
  const patch = (p: Partial<Filters>) => setDraft((d) => ({ ...d, ...p }));

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScreenHeader title={t("Filter")} />
      <ScrollView contentContainerClassName="gap-5 px-5 pb-8" keyboardShouldPersistTaps="handled">
        <ArticleFilterFields draft={draft} onPatch={patch} />

        <View className="mt-2 flex-row gap-3">
          <Pressable
            onPress={() => setDraft(emptyFilters)}
            className="h-12 flex-1 items-center justify-center rounded-lg border border-field bg-white active:opacity-80"
          >
            <Text className="font-poppins-semibold text-base text-black">{t("Atur Ulang")}</Text>
          </Pressable>
          <Pressable
            onPress={() => {
              setFilters(draft);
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
