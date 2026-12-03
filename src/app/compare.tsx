import { FeeBadge } from "@/src/components/ui/FeeBadge";
import { ScreenHeader } from "@/src/components/ui/ScreenHeader";
import { useT } from "@/src/context/language";
import { Journal } from "@/src/data/journals";
import { researches } from "@/src/data/research";
import {
  abbreviateJournalIndex,
  formatPublishMonths,
  indexColor,
  indexLabel,
  indexTextColor,
} from "@/src/lib/format";
import { fetchJournals } from "@/src/lib/journals";
import { useLocalSearchParams } from "expo-router";
import { ArrowRight, BookOpen } from "lucide-react-native";
import { ReactNode, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function IndexBox({ index, size = 40 }: { index: string; size?: number }) {
  return (
    <View
      style={{
        backgroundColor: indexColor(index),
        width: size,
        height: size,
        borderRadius: 10,
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <Text style={{ color: indexTextColor(index), fontSize: size * 0.32, fontFamily: "Poppins_700Bold" }}>
        {abbreviateJournalIndex(index)}
      </Text>
    </View>
  );
}

function JournalHeaderCard({ tag, journal, onChange }: { tag: string; journal: Journal; onChange: () => void }) {
  const { t } = useT();
  return (
    <View className="flex-1 rounded-2xl border border-line bg-white p-3 shadow-sm">
      <View className="flex-row items-center gap-2">
        <IndexBox index={journal.index} size={36} />
        <View className="flex-1">
          <Text className="font-poppins-bold text-[9px] text-info">{t(tag)}</Text>
          <Text numberOfLines={2} className="font-poppins-semibold text-[10px] leading-4 text-primary">
            {journal.name}
          </Text>
        </View>
      </View>
      <Pressable onPress={onChange} hitSlop={8} className="mt-1 self-end">
        <Text className="font-poppins-medium text-[9px] text-info">{t("Ganti")}</Text>
      </Pressable>
    </View>
  );
}

function Row({ label, a, b }: { label: string; a: string; b: string }) {
  const { t } = useT();
  const same = a === b;
  return (
    <View className="flex-row border-b border-line/60 py-3">
      <Text style={{ width: "26%" }} className="pr-2 font-poppins text-[11px] text-primary">
        {t(label)}
      </Text>
      <Text className="flex-1 pr-2 font-poppins text-[11px] text-muted">{a || "-"}</Text>
      <Text className={`flex-1 font-poppins text-[11px] ${same ? "text-muted" : "font-poppins-semibold text-primary"}`}>
        {b || "-"}
      </Text>
    </View>
  );
}

function CustomRow({ label, a, b }: { label: string; a: ReactNode; b: ReactNode }) {
  const { t } = useT();
  return (
    <View className="flex-row items-start border-b border-line/60 py-3">
      <Text style={{ width: "26%" }} className="pr-2 font-poppins text-[11px] text-primary">
        {t(label)}
      </Text>
      <View className="flex-1 pr-2">{a}</View>
      <View className="flex-1">{b}</View>
    </View>
  );
}

function TopicChips({ topics }: { topics: string[] }) {
  const { t } = useT();
  return (
    <View className="flex-row flex-wrap gap-1.5">
      {topics.map((topic) => (
        <View key={topic} className="rounded-full bg-[#E8F1FD] px-2 py-0.5">
          <Text className="font-poppins text-[9px] text-[#1A6FE0]">{t(topic)}</Text>
        </View>
      ))}
    </View>
  );
}

function Picker({
  title,
  journals,
  excludeId,
  onPick,
  right,
}: {
  title: string;
  journals: Journal[];
  excludeId?: string;
  onPick: (j: Journal) => void;
  right?: React.ReactNode;
}) {
  const { t } = useT();
  return (
    <SafeAreaView className="flex-1 bg-surface">
      <ScreenHeader title={title} right={right} />
      <ScrollView contentContainerClassName="gap-3 px-5 pb-10">
        {journals
          .filter((j) => j.id !== excludeId)
          .map((j) => (
            <Pressable
              key={j.id}
              onPress={() => onPick(j)}
              className="flex-row items-center gap-3 rounded-2xl border border-line bg-white p-3.5 active:opacity-80"
            >
              <IndexBox index={j.index} size={44} />
              <View className="flex-1">
                <Text numberOfLines={1} className="font-poppins-semibold text-xs text-primary">
                  {j.name}
                </Text>
                <Text className="font-poppins text-[10px] text-muted">
                  {indexLabel(j.index)} · {t(j.scope)}
                </Text>
              </View>
              <ArrowRight size={16} color="#9AA3B2" />
            </Pressable>
          ))}
      </ScrollView>
    </SafeAreaView>
  );
}

export default function Compare() {
  const { t, language, formatDate } = useT();
  // `a` = id penelitian (dari halaman detail); jurnalnya otomatis jadi Jurnal A.
  const { a, j } = useLocalSearchParams<{ a?: string; j?: string }>();
  const [list, setList] = useState<Journal[]>([]);
  const [source, setSource] = useState<"supabase" | "dummy">("dummy");
  const [loading, setLoading] = useState(true);
  const [jA, setJA] = useState<Journal | undefined>();
  const [jB, setJB] = useState<Journal | undefined>();

  useEffect(() => {
    let active = true;
    fetchJournals().then(({ data, source: src }) => {
      if (!active) return;
      setList(data);
      setSource(src);
      setLoading(false);
      const research = researches.find((r) => r.id === a);
      if (j) setJA(data.find((x) => x.id === j));
      else if (research) setJA(data.find((x) => x.name === research.journal));
    });
    return () => {
      active = false;
    };
  }, [a, j]);

  if (loading) {
    return (
      <SafeAreaView className="flex-1 bg-surface">
        <ScreenHeader title={t("Bandingkan Jurnal")} />
      </SafeAreaView>
    );
  }

  if (!jA) {
    return <Picker title={t("Pilih Jurnal A")} journals={list} onPick={setJA} />;
  }

  if (!jB) {
    return (
      <Picker
        title={t("Pilih Jurnal B")}
        journals={list}
        excludeId={jA.id}
        onPick={setJB}
        right={
          <Pressable onPress={() => setJA(undefined)} hitSlop={8}>
            <Text className="font-poppins-medium text-xs text-info">{t("Ganti A")}</Text>
          </Pressable>
        }
      />
    );
  }

  const pubsOf = (item: Journal) => researches.filter((r) => r.journal === item.name);
  // Nama negara "Inggris" dan "Indonesia" bentrok dengan nama bahasa di kamus, jadi ditangani khusus.
  const COUNTRY_EN: Record<string, string> = { Inggris: "United Kingdom", Indonesia: "Indonesia" };
  const countryOf = (c: string) => (language === "en" && COUNTRY_EN[c] ? COUNTRY_EN[c] : t(c));

  return (
    <SafeAreaView className="flex-1 bg-surface">
      <ScreenHeader
        title={t("Bandingkan Jurnal")}
        right={
          <Pressable
            onPress={() => {
              setJA(undefined);
              setJB(undefined);
            }}
            hitSlop={8}
          >
            <Text className="font-poppins-medium text-xs text-info">{t("Ulang")}</Text>
          </Pressable>
        }
      />
      <ScrollView contentContainerClassName="pb-10" showsVerticalScrollIndicator={false}>
        <View className="flex-row gap-2 px-5 pb-3">
          <JournalHeaderCard tag="Jurnal A" journal={jA} onChange={() => setJA(undefined)} />
          <JournalHeaderCard tag="Jurnal B" journal={jB} onChange={() => setJB(undefined)} />
        </View>

        <View className="mx-5 rounded-2xl bg-white p-4">
          <View className="flex-row border-b border-line pb-2">
            <Text style={{ width: "26%" }} className="font-poppins-bold text-xs text-primary">
              {t("Atribut")}
            </Text>
            <Text className="flex-1 font-poppins-bold text-xs text-primary">{t("Jurnal A")}</Text>
            <Text className="flex-1 font-poppins-bold text-xs text-primary">{t("Jurnal B")}</Text>
          </View>
          <Row label="Nama Jurnal" a={jA.name} b={jB.name} />
          <Row label="Indeks" a={indexLabel(jA.index)} b={indexLabel(jB.index)} />
          <Row label="Penerbit" a={jA.publisher} b={jB.publisher} />
          <Row label="Cakupan" a={t(jA.scope)} b={t(jB.scope)} />
          <Row
            label="Bulan Terbit"
            a={formatPublishMonths(jA.publishMonths, t)}
            b={formatPublishMonths(jB.publishMonths, t)}
          />
          <CustomRow
            label="Biaya Publikasi"
            a={<FeeBadge amount={jA.feeAmount} currency={jA.feeCurrency} compact />}
            b={<FeeBadge amount={jB.feeAmount} currency={jB.feeCurrency} compact />}
          />
          <Row label="Akses" a={t(jA.accessType)} b={t(jB.accessType)} />
          <Row label="Bahasa" a={t(jA.language)} b={t(jB.language)} />
          <Row label="Negara" a={countryOf(jA.country)} b={countryOf(jB.country)} />
          <Row label="ISSN" a={jA.issn ?? "-"} b={jB.issn ?? "-"} />
        </View>

        <View className="mx-5 mt-4 rounded-2xl bg-white p-4">
          <View className="mb-3 flex-row items-center gap-2">
            <BookOpen size={15} color="#1F3F6E" />
            <Text className="font-poppins-bold text-sm text-primary">{t("Topik yang Dicakup")}</Text>
          </View>
          <Text className="mb-1.5 font-poppins-semibold text-[10px] text-info">{t("Jurnal A")}</Text>
          <TopicChips topics={jA.topics} />
          <Text className="mb-1.5 mt-3 font-poppins-semibold text-[10px] text-info">{t("Jurnal B")}</Text>
          <TopicChips topics={jB.topics} />
          <Text className="mb-1.5 mt-4 font-poppins-semibold text-[10px] text-primary">{t("Topik yang sama")}</Text>
          {(() => {
            const common = jA.topics.filter((x) => jB.topics.some((y) => y.toLowerCase() === x.toLowerCase()));
            return common.length > 0 ? (
              <TopicChips topics={common} />
            ) : (
              <Text className="font-poppins text-[10px] text-muted">{t("Tidak ada topik yang beririsan.")}</Text>
            );
          })()}
        </View>

        <View className="mx-5 mt-4 rounded-2xl bg-white p-4">
          <Text className="mb-3 font-poppins-bold text-sm text-primary">{t("Publikasi di Aplikasi")}</Text>
          {[
            { tag: "Jurnal A", item: jA },
            { tag: "Jurnal B", item: jB },
          ].map(({ tag, item }) => (
            <View key={tag} className="mb-3">
              <Text className="mb-1.5 font-poppins-semibold text-[10px] text-info">{t(tag)}</Text>
              {pubsOf(item).length === 0 ? (
                <Text className="font-poppins text-[10px] text-muted">{t("Belum ada publikasi.")}</Text>
              ) : (
                pubsOf(item).map((r) => (
                  <View key={r.id} className="mb-1.5 rounded-lg border border-line bg-surface p-2">
                    <Text numberOfLines={2} className="font-poppins-semibold text-[11px] text-primary">
                      {r.title}
                    </Text>
                    <Text className="font-poppins text-[10px] text-muted">{formatDate(r.publishedAt)}</Text>
                  </View>
                ))
              )}
            </View>
          ))}
        </View>

        <Text className="mt-4 px-5 text-center font-poppins text-[10px] text-muted">
          {source === "supabase"
            ? t("Sumber data: Supabase")
            : t("Sumber data: data dummy (tabel journals belum tersedia)")}
        </Text>
      </ScrollView>
    </SafeAreaView>
  );
}
