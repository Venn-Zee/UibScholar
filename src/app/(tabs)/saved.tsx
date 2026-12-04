import { ResearchCard } from "@/src/components/ResearchCard";
import { SelectionExportBar } from "@/src/components/SelectionExportBar";
import { useT } from "@/src/context/language";
import { useSaved } from "@/src/context/saved";
import { researches } from "@/src/data/research";
import { useResponsive } from "@/src/hooks/use-responsive";
import { showAlert } from "@/src/lib/alert";
import { ExportFormat, exportResearches } from "@/src/lib/export";
import { useRouter } from "expo-router";
import { Bookmark } from "lucide-react-native";
import { useState } from "react";
import { FlatList, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

export default function Saved() {
  const router = useRouter();
  const { t } = useT();
  const { saved, toggleSave } = useSaved();
  const { columns, gridItemWidth, gridGap } = useResponsive();
  const items = researches.filter((r) => saved.includes(r.id));

  const [selecting, setSelecting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  const visibleSelectedIds = selectedIds.filter((id) => items.some((r) => r.id === id));
  const allSelected = items.length > 0 && items.every((r) => visibleSelectedIds.includes(r.id));

  const toggleSelect = (id: string) =>
    setSelectedIds((prev) => (prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]));

  const handleToggleSelectAll = () => {
    if (allSelected) {
      setSelectedIds([]);
    } else {
      setSelectedIds(items.map((r) => r.id));
    }
  };

  const handleCancelSelect = () => {
    setSelecting(false);
    setSelectedIds([]);
  };

  const handleExport = (format: ExportFormat) => {
    if (visibleSelectedIds.length === 0) {
      setSelecting(true);
      showAlert(t("Ekspor"), t("Pilih minimal 1 penelitian terlebih dahulu."));
      return;
    }
    const selectedItems = items.filter((r) => visibleSelectedIds.includes(r.id));
    exportResearches(selectedItems, format, t);
  };

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={["top"]}>
      <View className="px-5 pt-2">
        <Text className="font-poppins-bold text-2xl text-primary">{t("Tersimpan")}</Text>
        <SelectionExportBar
          totalLabel={t("{n} penelitian di pustaka kamu", { n: items.length })}
          itemCount={items.length}
          selecting={selecting}
          selectedCount={visibleSelectedIds.length}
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
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={gridItemWidth ? { width: gridItemWidth } : undefined}>
            <ResearchCard
              item={item}
              saved
              onToggleSave={() => toggleSave(item.id)}
              selectable={selecting}
              selected={visibleSelectedIds.includes(item.id)}
              onToggleSelect={() => toggleSelect(item.id)}
              onLongPress={() => {
                if (!selecting) setSelecting(true);
                if (!visibleSelectedIds.includes(item.id)) toggleSelect(item.id);
              }}
              onPress={() => router.push({ pathname: "/paper/[id]", params: { id: item.id } })}
            />
          </View>
        )}
        contentContainerClassName="gap-3 px-5 pb-32"
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View className="mt-20 items-center px-10">
            <Bookmark size={40} color="#9AA3B2" />
            <Text className="mt-3 text-center font-poppins text-sm text-muted">
              {t("Belum ada penelitian tersimpan. Ketuk ikon bookmark pada penelitian untuk menyimpannya.")}
            </Text>
          </View>
        }
      />
    </SafeAreaView>
  );
}
