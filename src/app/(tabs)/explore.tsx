import { ArticleFilterFields } from "@/src/components/ArticleFilterFields";
import { BellButton } from "@/src/components/BellButton";
import { ResearchCard } from "@/src/components/ResearchCard";
import { SelectionExportBar } from "@/src/components/SelectionExportBar";
import { FilterSheet } from "@/src/components/ui/FilterSheet";
import { useFilters } from "@/src/context/filters";
import { useT } from "@/src/context/language";
import { useSaved } from "@/src/context/saved";
import { researches } from "@/src/data/research";
import { useResponsive } from "@/src/hooks/use-responsive";
import { showAlert } from "@/src/lib/alert";
import { ExportFormat, exportResearches } from "@/src/lib/export";
import { countActiveFilters, emptyFilters, searchResearches } from "@/src/lib/search";
import { Filters } from "@/src/types/research";
import { useRouter } from "expo-router";
import { Search, SlidersHorizontal } from "lucide-react-native";
import { useMemo, useState } from "react";
import { FlatList, Pressable, Text, TextInput, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Explore() {
  const router = useRouter();
  const { t } = useT();
  const { filters, setFilters } = useFilters();
  const { saved, toggleSave } = useSaved();
  const { columns, gridItemWidth, gridGap } = useResponsive();
  const [query, setQuery] = useState("");
  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [showFilter, setShowFilter] = useState(false);
  const [draftFilters, setDraftFilters] = useState<Filters>(filters);

  const patchDraft = (p: Partial<Filters>) => setDraftFilters((d) => ({ ...d, ...p }));

  const results = useMemo(() => searchResearches(query, filters), [query, filters]);
  const activeCount = countActiveFilters(filters);

  const allSelected = results.length > 0 && results.every((r) => selectedIds.includes(r.id));

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleToggleSelectAll = () => {
    if (allSelected) {
      const visibleIds = new Set(results.map((r) => r.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleIds.has(id)));
    } else {
      const merged = new Set([...selectedIds, ...results.map((r) => r.id)]);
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
      showAlert(t("Ekspor"), t("Pilih minimal 1 penelitian terlebih dahulu."));
      return;
    }
    const items = researches.filter((r) => selectedIds.includes(r.id));
    exportResearches(items, format, t);
  };

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={["top"]}>
      <View className="px-5 pt-2">
        <View className="flex-row items-center justify-between">
          <Text className="font-poppins-bold text-2xl text-primary">{t("Cari Penelitian")}</Text>
          <BellButton />
        </View>

        <View className="mt-4 flex-row items-center gap-3">
          <View className="h-12 flex-1 flex-row items-center gap-2 rounded-2xl bg-white px-4">
            <Search size={18} color="#1F3F6E" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t("Cari penelitian, dosen, atau topik...")}
              placeholderTextColor="#9AA3B2"
              className="flex-1 font-poppins text-sm text-primary"
              returnKeyType="search"
            />
          </View>
          <Pressable
            onPress={() => {
              setDraftFilters(filters);
              setShowFilter(true);
            }}
            className="h-12 w-12 items-center justify-center rounded-2xl bg-white active:opacity-80"
          >
            <SlidersHorizontal size={18} color="#1F3F6E" />
            {activeCount > 0 && (
              <View className="absolute -right-1 -top-1 h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1">
                <Text className="font-poppins-bold text-[10px] text-primary">{activeCount}</Text>
              </View>
            )}
          </Pressable>
        </View>

        <View className="mt-4 h-px bg-primary" />

        <SelectionExportBar
          totalLabel={t("{n} Hasil Ditemukan", { n: results.length })}
          itemCount={results.length}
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
        data={results}
        numColumns={columns}
        columnWrapperStyle={columns > 1 ? { gap: gridGap } : undefined}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={gridItemWidth ? { width: gridItemWidth } : undefined}>
            <ResearchCard
              item={item}
              saved={saved.includes(item.id)}
              onToggleSave={() => toggleSave(item.id)}
              selectable={selecting}
              selected={selectedIds.includes(item.id)}
              onToggleSelect={() => toggleSelect(item.id)}
              onLongPress={() => {
                if (!selecting) setSelecting(true);
                if (!selectedIds.includes(item.id)) toggleSelect(item.id);
              }}
              onPress={() => router.push({ pathname: "/paper/[id]", params: { id: item.id } })}
            />
          </View>
        )}
        contentContainerClassName="gap-3 px-5 pb-32"
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <Text className="mt-10 text-center font-poppins text-sm text-muted">
            {t("Tidak ada penelitian yang cocok.")}
          </Text>
        }
      />

      <FilterSheet
        visible={showFilter}
        title="Filter Artikel"
        onClose={() => setShowFilter(false)}
        onReset={() => setDraftFilters(emptyFilters)}
        onApply={() => {
          setFilters(draftFilters);
          setShowFilter(false);
        }}
      >
        <ArticleFilterFields draft={draftFilters} onPatch={patchDraft} />
      </FilterSheet>
    </SafeAreaView>
  );
}
