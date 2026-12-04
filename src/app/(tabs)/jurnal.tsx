import { JournalFilterFields } from "@/src/components/JournalFilterFields";
import { SelectionExportBar } from "@/src/components/SelectionExportBar";
import { FeeBadge } from "@/src/components/ui/FeeBadge";
import { FilterSheet } from "@/src/components/ui/FilterSheet";
import { ScreenHeader } from "@/src/components/ui/ScreenHeader";
import { useFilters } from "@/src/context/filters";
import { useT } from "@/src/context/language";
import { Journal } from "@/src/data/journals";
import { useResponsive } from "@/src/hooks/use-responsive";
import { showAlert } from "@/src/lib/alert";
import { ExportFormat, exportJournals } from "@/src/lib/export";
import {
  abbreviateJournalIndex,
  formatPublishMonths,
  indexColor,
  indexLabel,
  indexTextColor,
} from "@/src/lib/format";
import {
  countActiveJournalFilters,
  emptyJournalFilters,
  fetchJournals,
  filterJournals,
  JournalFilters,
} from "@/src/lib/journals";
import { useRouter } from "expo-router";
import { Calendar, Check, GitCompare, Search, SlidersHorizontal } from "lucide-react-native";
import { useEffect, useMemo, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const GROUPS = ["Semua", "Scopus", "Sinta"] as const;
type Group = (typeof GROUPS)[number];

export default function JurnalList() {
  const router = useRouter();
  const { t } = useT();
  const { journalFilters, setJournalFilters } = useFilters();
  const { columns, gridItemWidth, gridGap } = useResponsive();
  const [list, setList] = useState<Journal[]>([]);
  const [query, setQuery] = useState("");
  const [group, setGroup] = useState<Group>("Semua");
  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showFilter, setShowFilter] = useState(false);
  const [draftFilters, setDraftFilters] = useState<JournalFilters>(journalFilters);

  const patchDraft = (p: Partial<JournalFilters>) => setDraftFilters((d) => ({ ...d, ...p }));

  useEffect(() => {
    let active = true;
    fetchJournals().then(({ data }) => active && setList(data));
    return () => {
      active = false;
    };
  }, []);

  const items = useMemo(
    () => filterJournals(list, query, group, journalFilters),
    [list, query, group, journalFilters],
  );
  const activeFilterCount = countActiveJournalFilters(journalFilters);

  const allSelected = items.length > 0 && items.every((j) => selectedIds.includes(j.id));

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleToggleSelectAll = () => {
    if (allSelected) {
      const visibleIds = new Set(items.map((j) => j.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...items.map((j) => j.id)]);
      setSelectedIds([...merged]);
    }
  };

  const handleCancelSelect = () => {
    setSelecting(false);
    setSelectedIds([]);
  };

  const handleExport = (format: ExportFormat) => {
    if (selectedIds.length === 0) {
      setSelecting(true);
      showAlert(t("Ekspor"), t("Pilih minimal 1 jurnal terlebih dahulu."));
      return;
    }
    const selectedItems = list.filter((j) => selectedIds.includes(j.id));
    exportJournals(selectedItems, format, t);
  };

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={["top"]}>
      <ScreenHeader title={t("Daftar Jurnal")} hideBack />
      <View className="px-5">
        <View className="mb-3 flex-row items-center gap-3">
          <View className="h-12 flex-1 flex-row items-center gap-2 rounded-2xl bg-white px-4">
            <Search size={18} color="#1F3F6E" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t("Cari jurnal, penerbit, atau topik...")}
              placeholderTextColor="#9AA3B2"
              className="flex-1 font-poppins text-sm text-primary"
            />
          </View>
          <Pressable
            onPress={() => {
              setDraftFilters(journalFilters);
              setShowFilter(true);
            }}
            className="h-12 w-12 items-center justify-center rounded-2xl bg-white active:opacity-80"
          >
            <SlidersHorizontal size={18} color="#1F3F6E" />
            {activeFilterCount > 0 && (
              <View className="absolute -right-1 -top-1 h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1">
                <Text className="font-poppins-bold text-[10px] text-primary">{activeFilterCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        <View className="flex-row gap-2">
          {GROUPS.map((g) => (
            <Pressable
              key={g}
              onPress={() => setGroup(g)}
              className={`rounded-full border px-4 py-1.5 ${
                group === g ? "border-primary bg-primary" : "border-line bg-white"
              }`}
            >
              <Text className={`font-poppins-medium text-xs ${group === g ? "text-white" : "text-muted"}`}>
                {t(g)}
              </Text>
            </Pressable>
          ))}
        </View>

        <SelectionExportBar
          totalLabel={t("{n} Jurnal Ditemukan", { n: items.length })}
          itemCount={items.length}
          selecting={selecting}
          selectedCount={selectedIds.length}
          allSelected={allSelected}
          onStartSelect={() => setSelecting(true)}
          onCancelSelect={handleCancelSelect}
          onToggleSelectAll={handleToggleSelectAll}
          onExport={handleExport}
        />
      </View>

      <FlatList
        key={columns}
        data={items}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? { gap: gridGap } : undefined}
        keyExtractor={(j) => j.id}
        contentContainerClassName="gap-3 px-5 pb-32"
        renderItem={({ item }) => {
          const isSelected = selectedIds.includes(item.id);
          return (
            <View style={gridItemWidth ? { width: gridItemWidth } : undefined}>
              <Pressable
                onPress={() =>
                  selecting
                    ? toggleSelect(item.id)
                    : router.push({ pathname: "/jurnal/[id]", params: { id: item.id } } as never)
                }
                onLongPress={() => {
                  if (!selecting) setSelecting(true);
                  if (!isSelected) toggleSelect(item.id);
                }}
                style={{
                  borderColor: selecting && isSelected ? "#1F3F6E" : undefined,
                  backgroundColor: selecting && isSelected ? "#F4F8FD" : "#FFFFFF",
                }}
                className="grow rounded-2xl border border-line bg-white p-3.5 active:opacity-90"
              >
                <View className="flex-row items-start gap-3">
                  <View
                    style={{
                      backgroundColor: indexColor(item.index),
                      width: 56,
                      height: 56,
                      borderRadius: 12,
                      alignItems: "center",
                      justifyContent: "center",
                    }}
                  >
                    <Text style={{ color: indexTextColor(item.index), fontSize: 18, fontFamily: "Poppins_700Bold" }}>
                      {abbreviateJournalIndex(item.index)}
                    </Text>
                  </View>
                  <View className="flex-1">
                    <Text numberOfLines={2} className="font-poppins-bold text-sm leading-5 text-primary">
                      {item.name}
                    </Text>
                    <Text className="font-poppins text-[11px] text-muted">
                      {indexLabel(item.index)} · {t(item.scope)}
                    </Text>
                  </View>
                  {selecting ? (
                    <Pressable onPress={() => toggleSelect(item.id)} hitSlop={10} className="p-0.5">
                      <View
                        className={`h-5 w-5 items-center justify-center rounded border-2 ${
                          isSelected ? "border-primary bg-primary" : "border-field bg-white"
                        }`}
                      >
                        {isSelected && <Check size={12} color="#FFFFFF" strokeWidth={3} />}
                      </View>
                    </Pressable>
                  ) : null}
                </View>

                <Text numberOfLines={1} className="mt-2 font-poppins text-[11px] text-muted">
                  {item.publisher}
                </Text>

                <View className="mt-1 flex-row items-center gap-1.5">
                  <Calendar size={12} color="#7A8494" />
                  <Text numberOfLines={1} className="flex-1 font-poppins text-[11px] text-muted">
                    {formatPublishMonths(item.publishMonths, t)}
                  </Text>
                </View>

                <View className="mt-1.5 flex-row flex-wrap items-center gap-2">
                  <FeeBadge amount={item.feeAmount} currency={item.feeCurrency} compact />
                  <Text className="font-poppins text-[10px] text-muted">· {t(item.accessType)}</Text>
                </View>

                <View className="mt-2 flex-row flex-wrap gap-1.5">
                  {item.topics.slice(0, 4).map((topic) => (
                    <View key={topic} className="rounded-full bg-[#E8F1FD] px-2 py-0.5">
                      <Text className="font-poppins text-[9px] text-[#1A6FE0]">{t(topic)}</Text>
                    </View>
                  ))}
                </View>

                {!selecting && (
                  <Pressable
                    onPress={() => router.push({ pathname: "/compare", params: { j: item.id } })}
                    className="mt-3 flex-row items-center justify-center gap-1.5 self-start rounded-lg border border-primary px-3 py-1.5 active:opacity-80"
                  >
                    <GitCompare size={13} color="#1F3F6E" />
                    <Text className="font-poppins-semibold text-[11px] text-primary">
                      {t("Bandingkan Jurnal")}
                    </Text>
                  </Pressable>
                )}
              </Pressable>
            </View>
          );
        }}
        ListEmptyComponent={
          <Text className="mt-10 text-center font-poppins text-sm text-muted">
            {t("Jurnal tidak ditemukan.")}
          </Text>
        }
      />

      <FilterSheet
        visible={showFilter}
        title="Filter Jurnal"
        onClose={() => setShowFilter(false)}
        onReset={() => setDraftFilters(emptyJournalFilters)}
        onApply={() => {
          setJournalFilters(draftFilters);
          setShowFilter(false);
        }}
      >
        <JournalFilterFields draft={draftFilters} onPatch={patchDraft} />
      </FilterSheet>
    </SafeAreaView>
  );
}
