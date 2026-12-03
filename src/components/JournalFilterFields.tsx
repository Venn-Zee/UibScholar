import { MultiSelect } from "@/src/components/ui/MultiSelect";
import { useT } from "@/src/context/language";
import { JOURNAL_INDEXES, MONTHS } from "@/src/data/programs";
import { currencySymbol, indexLabel } from "@/src/lib/format";
import { JournalFeeCurrencyFilter, JournalFilters } from "@/src/lib/journals";
import { Pressable, Text, TextInput, View } from "react-native";

const CURRENCY_OPTIONS: { value: JournalFeeCurrencyFilter; label: string }[] = [
  { value: "all", label: "Semua" },
  { value: "IDR", label: "IDR" },
  { value: "USD", label: "USD" },
  { value: "SGD", label: "SGD" },
  { value: "JPY", label: "JPY" },
];

type Props = {
  draft: JournalFilters;
  onPatch: (patch: Partial<JournalFilters>) => void;
};

/**
 * Kolom filter jurnal: Indeks Sinta/Scopus, Bulan Publikasi, dan Rentang Biaya Publikasi.
 * Dipakai di pop-up FilterSheet pada tab Jurnal dan halaman fallback /filter-jurnal.
 */
export function JournalFilterFields({ draft, onPatch }: Props) {
  const { t } = useT();
  const isFreeOnly = draft.feeMin === "0" && draft.feeMax === "0";
  const prefix = draft.feeCurrency === "all" ? "" : currencySymbol(draft.feeCurrency).trim();

  return (
    <>
      <MultiSelect
        label={t("Indeks Sinta / Scopus")}
        values={draft.indexes}
        options={JOURNAL_INDEXES}
        formatOption={(v) => t(indexLabel(v))}
        onChange={(v) => onPatch({ indexes: v })}
        searchPlaceholder={t("Cari indeks...")}
      />

      <MultiSelect
        label={t("Bulan Publikasi")}
        values={draft.publishMonths}
        options={MONTHS}
        onChange={(v) => onPatch({ publishMonths: v })}
        searchPlaceholder={t("Cari bulan...")}
      />

      {/* Rentang Biaya Publikasi */}
      <View>
        <Text className="mb-2 font-poppins-semibold text-sm text-primary">
          {t("Rentang Biaya Publikasi")}
        </Text>

        <Text className="mb-1.5 font-poppins text-xs text-muted">{t("Mata Uang")}</Text>
        <View className="mb-3 flex-row flex-wrap gap-2">
          {CURRENCY_OPTIONS.map((opt) => {
            const active = draft.feeCurrency === opt.value;
            return (
              <Pressable
                key={opt.value}
                onPress={() => onPatch({ feeCurrency: opt.value })}
                style={{
                  backgroundColor: active ? "#1F3F6E" : "#FFFFFF",
                  borderColor: active ? "#1F3F6E" : "#CBD5E1",
                  borderWidth: 1,
                }}
                className="rounded-full px-3.5 py-1.5 active:opacity-80"
              >
                <Text
                  style={{ color: active ? "#FFFFFF" : "#1F3F6E" }}
                  className="font-poppins-medium text-xs"
                >
                  {opt.value === "all" ? t(opt.label) : opt.label}
                </Text>
              </Pressable>
            );
          })}
        </View>

        <View className="flex-row items-center gap-2.5">
          <View className="flex-1">
            <Text className="mb-1 font-poppins text-xs text-muted">{t("Biaya Minimum")}</Text>
            <View className="h-12 flex-row items-center gap-1.5 rounded-lg border border-field bg-white px-3">
              {prefix ? (
                <Text className="font-poppins-semibold text-xs text-muted">{prefix}</Text>
              ) : null}
              <TextInput
                value={draft.feeMin}
                onChangeText={(v) => onPatch({ feeMin: v.replace(/[^\d.,]/g, "") })}
                placeholder="0"
                placeholderTextColor="#9AA3B2"
                keyboardType="numeric"
                className="flex-1 font-poppins text-sm text-primary"
              />
            </View>
          </View>

          <Text className="mt-5 font-poppins-semibold text-sm text-muted">–</Text>

          <View className="flex-1">
            <Text className="mb-1 font-poppins text-xs text-muted">{t("Biaya Maksimum")}</Text>
            <View className="h-12 flex-row items-center gap-1.5 rounded-lg border border-field bg-white px-3">
              {prefix ? (
                <Text className="font-poppins-semibold text-xs text-muted">{prefix}</Text>
              ) : null}
              <TextInput
                value={draft.feeMax}
                onChangeText={(v) => onPatch({ feeMax: v.replace(/[^\d.,]/g, "") })}
                placeholder={draft.feeCurrency === "USD" ? "2000" : "1000000"}
                placeholderTextColor="#9AA3B2"
                keyboardType="numeric"
                className="flex-1 font-poppins text-sm text-primary"
              />
            </View>
          </View>
        </View>

        <Pressable
          onPress={() =>
            isFreeOnly ? onPatch({ feeMin: "", feeMax: "" }) : onPatch({ feeMin: "0", feeMax: "0" })
          }
          style={{
            backgroundColor: isFreeOnly ? "#1F3F6E" : "#FFFFFF",
            borderColor: isFreeOnly ? "#1F3F6E" : "#CBD5E1",
            borderWidth: 1,
          }}
          className="mt-2.5 self-start rounded-full px-3 py-1 active:opacity-80"
        >
          <Text
            style={{ color: isFreeOnly ? "#FFFFFF" : "#1F3F6E" }}
            className="font-poppins-medium text-[11px]"
          >
            {t("Gratis saja (0)")}
          </Text>
        </Pressable>
      </View>
    </>
  );
}
