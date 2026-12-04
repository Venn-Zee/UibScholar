import { useSheetOverlay } from "@/src/components/ui/FilterSheet";
import { useT } from "@/src/context/language";
import { Check, ChevronDown, Search, X } from "lucide-react-native";
import { useEffect, useId, useMemo, useRef, useState } from "react";
import {
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from "react-native";

type Props = {
  label: string;
  values: string[];
  options: readonly string[];
  onChange: (values: string[]) => void;
  placeholder?: string;
  searchPlaceholder?: string;
  /** Tampilkan search bar di dalam daftar dropdown (default: true). */
  searchable?: boolean;
  /** Opsional: ubah tampilan label opsi (mis. "Q1" → "Scopus Q1"). */
  formatOption?: (option: string) => string;
};

type SheetProps = {
  label: string;
  values: string[];
  options: readonly string[];
  onChange: (values: string[]) => void;
  searchable: boolean;
  searchPlaceholder: string;
  formatOption?: (option: string) => string;
  onClose: () => void;
};

/**
 * Isi lembar daftar pilihan ganda. Didefinisikan di level modul agar state `query`
 * dan fokus `TextInput` tetap terjaga saat `values` berubah di dalam portal FilterSheet.
 */
function MultiSelectContent({
  label,
  values,
  options,
  onChange,
  searchable,
  searchPlaceholder,
  formatOption,
  onClose,
}: SheetProps) {
  const { t, language } = useT();
  const [query, setQuery] = useState("");

  const labelOf = (o: string) => (formatOption ? formatOption(o) : t(o));

  const filtered = useMemo(() => {
    if (!searchable) return options;
    const q = query.trim().toLowerCase();
    if (!q) return options;
    return options.filter((o) => o.toLowerCase().includes(q) || labelOf(o).toLowerCase().includes(q));
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [options, query, language, formatOption, searchable]);

  const toggle = (opt: string) =>
    onChange(values.includes(opt) ? values.filter((v) => v !== opt) : [...values, opt]);

  return (
    <View className="flex-1 justify-end bg-black/40">
      {/* Latar untuk menutup; terpisah dari sheet agar mengetik/tap di sheet tidak menutup. */}
      <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
      <View
        style={{ maxHeight: "75%" }}
        className="w-full max-w-[560px] self-center rounded-t-3xl bg-white px-5 pb-6 pt-5"
      >
        <Text className="mb-3 font-poppins-bold text-lg text-primary">{t(label)}</Text>

        {searchable && (
          <View className="mb-2 h-11 flex-row items-center gap-2 rounded-full border border-field bg-white px-4">
            <Search size={16} color="#1F3F6E" />
            <TextInput
              value={query}
              onChangeText={setQuery}
              placeholder={t(searchPlaceholder)}
              placeholderTextColor="#9AA3B2"
              autoCorrect={false}
              className="flex-1 font-poppins text-sm text-primary"
            />
            {query.length > 0 && (
              <Pressable onPress={() => setQuery("")} hitSlop={8}>
                <X size={16} color="#7A8494" />
              </Pressable>
            )}
          </View>
        )}

        <FlatList
          data={filtered}
          keyExtractor={(o) => o}
          keyboardShouldPersistTaps="handled"
          style={{ flexGrow: 0 }}
          renderItem={({ item }) => {
            const selected = values.includes(item);
            return (
              <Pressable
                onPress={() => toggle(item)}
                className="flex-row items-center gap-3 border-b border-line py-3"
              >
                <View
                  style={{
                    borderColor: selected ? "#1F3F6E" : "#CBD5E1",
                    backgroundColor: selected ? "#1F3F6E" : "#FFFFFF",
                  }}
                  className="h-5 w-5 items-center justify-center rounded border-2"
                >
                  {selected && <Check size={12} color="white" strokeWidth={3} />}
                </View>
                <Text className={`flex-1 font-poppins text-sm ${selected ? "text-primary" : "text-muted"}`}>
                  {labelOf(item)}
                </Text>
              </Pressable>
            );
          }}
          ListEmptyComponent={
            <Text className="py-6 text-center font-poppins text-sm text-muted">
              {t("Tidak ada hasil untuk “{query}”.", { query })}
            </Text>
          }
        />

        <View className="mt-4 flex-row gap-3">
          <Pressable
            onPress={() => onChange([])}
            disabled={values.length === 0}
            className={`h-11 flex-1 items-center justify-center rounded-lg border border-field bg-white active:opacity-80 ${
              values.length === 0 ? "opacity-40" : ""
            }`}
          >
            <Text className="font-poppins-semibold text-sm text-black">{t("Hapus Pilihan")}</Text>
          </Pressable>
          <Pressable
            onPress={onClose}
            className="h-11 flex-[1.4] items-center justify-center rounded-lg bg-primary active:opacity-80"
          >
            <Text className="font-poppins-semibold text-sm text-white">
              {t("Selesai")}
              {values.length ? ` (${values.length})` : ""}
            </Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

/** Dropdown pilihan ganda dengan opsi pencarian dinamis (menyaring saat user mengetik). */
export function MultiSelect({
  label,
  values,
  options,
  onChange,
  placeholder = "Semua",
  searchPlaceholder = "Cari...",
  searchable = true,
  formatOption,
}: Props) {
  const { t } = useT();
  const sheetOverlay = useSheetOverlay();
  const pickerKey = useId();
  const [open, setOpen] = useState(false);
  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  const labelOf = (o: string) => (formatOption ? formatOption(o) : t(o));
  const close = () => {
    setOpen(false);
    sheetOverlay?.closeOverlay(pickerKey);
  };

  // Jika berada di dalam FilterSheet, render picker di lapisan portal FilterSheet (hindari Modal bertumpuk).
  useEffect(() => {
    if (!sheetOverlay || !open) return;
    sheetOverlay.openOverlay(
      pickerKey,
      <MultiSelectContent
        key={pickerKey}
        label={label}
        values={values}
        options={options}
        onChange={(next) => onChangeRef.current(next)}
        searchable={searchable}
        searchPlaceholder={searchPlaceholder}
        formatOption={formatOption}
        onClose={close}
      />,
      close,
    );
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, label, values, options, searchable, searchPlaceholder, formatOption]);

  useEffect(() => {
    return () => {
      sheetOverlay?.closeOverlay(pickerKey);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const summary =
    values.length === 0
      ? t(placeholder)
      : values.length <= 2
        ? values.map((v) => labelOf(v)).join(", ")
        : t("{n} dipilih", { n: values.length });

  return (
    <View className="w-full">
      <Text className="mb-1.5 font-poppins-semibold text-sm text-primary">{t(label)}</Text>
      <Pressable
        onPress={() => setOpen(true)}
        style={{ minHeight: 48 }}
        className="flex-row items-center justify-between rounded-lg border border-field bg-white px-4 py-2"
      >
        <Text
          numberOfLines={1}
          className={`mr-2 flex-1 font-poppins text-sm ${values.length ? "text-primary" : "text-muted"}`}
        >
          {summary}
        </Text>
        {values.length > 0 && (
          <View className="mr-2 h-5 min-w-5 items-center justify-center rounded-full bg-accent px-1">
            <Text className="font-poppins-bold text-[10px] text-primary">{values.length}</Text>
          </View>
        )}
        <ChevronDown size={18} color="#1F3F6E" />
      </Pressable>

      {/* Saat dipakai di luar FilterSheet, gunakan Modal sendiri seperti biasa. */}
      {!sheetOverlay && (
        <Modal visible={open} transparent animationType="fade" onRequestClose={close}>
          <KeyboardAvoidingView
            behavior={Platform.OS === "ios" ? "padding" : undefined}
            style={{ flex: 1 }}
          >
            <MultiSelectContent
              label={label}
              values={values}
              options={options}
              onChange={onChange}
              searchable={searchable}
              searchPlaceholder={searchPlaceholder}
              formatOption={formatOption}
              onClose={close}
            />
          </KeyboardAvoidingView>
        </Modal>
      )}
    </View>
  );
}
