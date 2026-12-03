import { Button } from "@/src/components/ui/Button";
import { FeeBadge } from "@/src/components/ui/FeeBadge";
import { useT } from "@/src/context/language";
import { Journal, journals as localJournals } from "@/src/data/journals";
import {
  abbreviateJournalIndex,
  formatPublishMonths,
  indexColor,
  indexLabel,
  indexSubtextColor,
  indexTextColor,
} from "@/src/lib/format";
import { fetchJournals } from "@/src/lib/journals";
import { useLocalSearchParams, useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { Award, BookOpen, Building2, ChevronLeft, ExternalLink, Share2 } from "lucide-react-native";
import { ReactNode, useEffect, useState } from "react";
import { Pressable, ScrollView, Share, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

type Tab = "info" | "ringkasan";

function InfoRow({ label, value, children }: { label: string; value?: string; children?: ReactNode }) {
  return (
    <View className="flex-row items-start py-2">
      <Text className="w-[38%] pr-3 font-poppins text-sm text-primary">{label}</Text>
      {children ? (
        <View className="flex-1">{children}</View>
      ) : (
        <Text className="flex-1 font-poppins text-sm text-muted">{value || "-"}</Text>
      )}
    </View>
  );
}

export default function JournalDetail() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const router = useRouter();
  const { t, language } = useT();
  const [tab, setTab] = useState<Tab>("info");
  const [journal, setJournal] = useState<Journal | undefined>(() =>
    localJournals.find((j) => j.id === id),
  );
  const [loading, setLoading] = useState(!journal);

  useEffect(() => {
    let active = true;
    fetchJournals().then(({ data }) => {
      if (!active) return;
      setJournal(data.find((j) => j.id === id));
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [id]);

  const handleBack = () => {
    if (router.canGoBack()) router.back();
    else router.replace("/(tabs)/jurnal" as never);
  };

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-white">
        <View className="flex-row items-center px-5 pt-2">
          <Pressable onPress={handleBack} hitSlop={10}>
            <ChevronLeft size={26} color="#1F3F6E" />
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  if (!journal) {
    return (
      <SafeAreaView className="flex-1 items-center justify-center bg-surface">
        <Text className="font-poppins text-muted">{t("Jurnal tidak ditemukan.")}</Text>
      </SafeAreaView>
    );
  }

  // Nama negara "Inggris" dan "Indonesia" bentrok dengan nama bahasa di kamus, jadi ditangani khusus.
  const COUNTRY_EN: Record<string, string> = { Inggris: "United Kingdom", Indonesia: "Indonesia" };
  const countryOf = (c: string) => (language === "en" && COUNTRY_EN[c] ? COUNTRY_EN[c] : t(c));

  return (
    <SafeAreaView className="flex-1 bg-white">
      <View className="flex-row items-center justify-between px-5 pt-2">
        <Pressable onPress={handleBack} hitSlop={10}>
          <ChevronLeft size={26} color="#1F3F6E" />
        </Pressable>
      </View>

      <ScrollView showsVerticalScrollIndicator={false}>
        <View className="mt-4 flex-row gap-4 px-6">
          {/* Kotak Index Jurnal */}
          <View
            style={{
              width: 72,
              height: 96,
              borderRadius: 16,
              backgroundColor: indexColor(journal.index),
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Text
              style={{
                color: indexTextColor(journal.index),
                fontSize: 24,
                fontFamily: "Poppins_700Bold",
                lineHeight: 30,
              }}
            >
              {abbreviateJournalIndex(journal.index)}
            </Text>
            <Text
              style={{
                color: indexSubtextColor(journal.index),
                fontSize: 8,
                fontFamily: "Poppins_400Regular",
                textAlign: "center",
                marginTop: 2,
                paddingHorizontal: 4,
              }}
              numberOfLines={2}
            >
              {indexLabel(journal.index)}
            </Text>
          </View>

          <View className="flex-1">
            <Text className="font-poppins-bold text-base leading-5 text-primary">{journal.name}</Text>
            <View className="mt-2 flex-row items-center gap-1.5">
              <Building2 size={12} color="#7A8494" />
              <Text className="flex-1 font-poppins text-[11px] text-muted">{journal.publisher}</Text>
            </View>
            <View className="mt-1 flex-row items-center gap-1.5">
              <Award size={12} color="#7A8494" />
              <Text className="flex-1 font-poppins-semibold text-[11px] text-muted">
                {indexLabel(journal.index)}
              </Text>
            </View>
            <View className="mt-1 flex-row items-center gap-1.5">
              <BookOpen size={12} color="#7A8494" />
              <Text className="flex-1 font-poppins text-[11px] text-muted">{t(journal.scope)}</Text>
            </View>
          </View>
        </View>

        <View className="mt-5 flex-row border-b border-line">
          {([
            ["info", "Informasi Umum"],
            ["ringkasan", "Ringkasan"],
          ] as const).map(([key, label]) => (
            <Pressable
              key={key}
              onPress={() => setTab(key)}
              className={`flex-1 items-center py-3 ${tab === key ? "border-b-2 border-primary" : ""}`}
            >
              <Text className={`font-poppins-semibold text-sm ${tab === key ? "text-primary" : "text-muted"}`}>
                {t(label)}
              </Text>
            </Pressable>
          ))}
        </View>

        <View className="m-5 rounded-2xl border border-line bg-white p-5">
          {tab === "info" ? (
            <>
              <Text className="mb-2 font-poppins-bold text-lg text-primary">{t("Informasi Umum")}</Text>
              <InfoRow label={t("Nama Jurnal")} value={journal.name} />
              <InfoRow label={t("Indeks")} value={indexLabel(journal.index)} />
              <InfoRow label={t("Penerbit")} value={journal.publisher} />
              <InfoRow label={t("Cakupan")} value={t(journal.scope)} />
              <InfoRow label={t("Bulan Terbit")} value={formatPublishMonths(journal.publishMonths, t)} />
              <InfoRow label={t("Biaya Publikasi")}>
                <FeeBadge amount={journal.feeAmount} currency={journal.feeCurrency} />
              </InfoRow>
              <InfoRow label={t("Akses")} value={t(journal.accessType)} />
              <InfoRow label={t("Bahasa")} value={t(journal.language)} />
              <InfoRow label={t("Negara")} value={countryOf(journal.country)} />
              <InfoRow label={t("ISSN")} value={journal.issn ?? "-"} />
              {journal.eIssn ? <InfoRow label="E-ISSN" value={journal.eIssn} /> : null}
            </>
          ) : (
            <>
              <Text className="font-poppins-bold text-lg text-primary">{t("Ringkasan")}</Text>
              <Text className="mt-2 font-poppins text-sm leading-6 text-muted">
                {journal.description || "-"}
              </Text>
              <Text className="mb-2 mt-5 font-poppins-bold text-lg text-primary">{t("Topik yang Dicakup")}</Text>
              <View className="flex-row flex-wrap gap-2">
                {journal.topics.map((topic) => (
                  <View key={topic} className="rounded-full bg-info-bg px-3 py-1">
                    <Text className="font-poppins-medium text-[11px] uppercase text-info">{t(topic)}</Text>
                  </View>
                ))}
              </View>
            </>
          )}
        </View>
      </ScrollView>

      <View className="flex-row items-center gap-3 border-t border-line bg-white px-5 py-3">
        <Pressable
          onPress={() =>
            Share.share({
              message: journal.website ? `${journal.name}\n${journal.website}` : journal.name,
            })
          }
          className="h-11 w-11 items-center justify-center rounded-lg border border-primary"
        >
          <Share2 size={18} color="#1F3F6E" />
        </Pressable>
        {journal.website ? (
          <Pressable
            onPress={() => WebBrowser.openBrowserAsync(journal.website!)}
            className="h-11 w-11 items-center justify-center rounded-lg border border-primary"
          >
            <ExternalLink size={18} color="#1F3F6E" />
          </Pressable>
        ) : null}
        <View className="flex-1">
          <Button
            label={t("Bandingkan Jurnal")}
            onPress={() => router.push({ pathname: "/compare", params: { j: journal.id } })}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}
