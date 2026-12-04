import { useT } from "@/src/context/language";
import { ExportFormat } from "@/src/lib/export";
import { CheckSquare, Download, FileSpreadsheet, X } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

type Props = {
  totalLabel: string;
  itemCount: number;
  selecting: boolean;
  selectedCount: number;
  allSelected: boolean;
  onStartSelect: () => void;
  onCancelSelect: () => void;
  onToggleSelectAll: () => void;
  onExport: (format: ExportFormat) => void;
};

/**
 * Bilah aksi di bagian atas daftar penelitian untuk memilih beberapa item
 * dan mengekspor ke Excel atau CSV.
 */
export function SelectionExportBar({
  totalLabel,
  itemCount,
  selecting,
  selectedCount,
  allSelected,
  onStartSelect,
  onCancelSelect,
  onToggleSelectAll,
  onExport,
}: Props) {
  const { t } = useT();

  return (
    <View className="mb-3 mt-3 gap-2">
      <View className="flex-row flex-wrap items-center justify-between gap-2">
        <Text className="font-poppins-semibold text-xs text-primary">
          {selecting ? t("{n} dipilih", { n: selectedCount }) : totalLabel}
        </Text>

        {(itemCount > 0 || selecting) && (
          <View className="flex-row flex-wrap items-center gap-2">
            {selecting ? (
              <>
                {itemCount > 0 && (
                  <Pressable
                    onPress={onToggleSelectAll}
                    className="rounded-lg border border-line bg-white px-2.5 py-1.5 active:opacity-80"
                  >
                    <Text className="font-poppins-medium text-[11px] text-primary">
                      {allSelected ? t("Batal Pilih Semua") : t("Pilih Semua")}
                    </Text>
                  </Pressable>
                )}
                <Pressable
                  onPress={onCancelSelect}
                  className="flex-row items-center gap-1 rounded-lg border border-line bg-white px-2.5 py-1.5 active:opacity-80"
                >
                  <X size={13} color="#7A8494" />
                  <Text className="font-poppins-medium text-[11px] text-muted">{t("Batal")}</Text>
                </Pressable>
              </>
            ) : (
              <Pressable
                onPress={onStartSelect}
                className="flex-row items-center gap-1.5 rounded-lg border border-line bg-white px-3 py-1.5 active:opacity-80"
              >
                <CheckSquare size={14} color="#1F3F6E" />
                <Text className="font-poppins-semibold text-[11px] text-primary">{t("Pilih")}</Text>
              </Pressable>
            )}

            <Pressable
              onPress={() => onExport("excel")}
              style={{
                backgroundColor: selectedCount > 0 ? "#166534" : "#FFFFFF",
                borderColor: selectedCount > 0 ? "#166534" : "#CBD5E1",
                borderWidth: 1,
              }}
              className="flex-row items-center gap-1.5 rounded-lg px-3 py-1.5 active:opacity-80"
            >
              <FileSpreadsheet size={14} color={selectedCount > 0 ? "#FFFFFF" : "#166534"} />
              <Text
                style={{ color: selectedCount > 0 ? "#FFFFFF" : "#166534" }}
                className="font-poppins-semibold text-[11px]"
              >
                {selectedCount > 0 ? `${t("Export Excel")} (${selectedCount})` : t("Export Excel")}
              </Text>
            </Pressable>

            <Pressable
              onPress={() => onExport("csv")}
              style={{
                backgroundColor: selectedCount > 0 ? "#1F3F6E" : "#FFFFFF",
                borderColor: selectedCount > 0 ? "#1F3F6E" : "#CBD5E1",
                borderWidth: 1,
              }}
              className="flex-row items-center gap-1.5 rounded-lg px-3 py-1.5 active:opacity-80"
            >
              <Download size={14} color={selectedCount > 0 ? "#FFFFFF" : "#1F3F6E"} />
              <Text
                style={{ color: selectedCount > 0 ? "#FFFFFF" : "#1F3F6E" }}
                className="font-poppins-semibold text-[11px]"
              >
                {selectedCount > 0 ? `${t("Export CSV")} (${selectedCount})` : t("Export CSV")}
              </Text>
            </Pressable>
          </View>
        )}
      </View>
    </View>
  );
}
