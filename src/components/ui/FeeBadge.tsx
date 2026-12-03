import { useT } from "@/src/context/language";
import { Currency } from "@/src/data/journals";
import { formatFeeWithSymbol } from "@/src/lib/format";
import { Text, View } from "react-native";

type Props = {
  amount: number;
  currency: Currency;
  compact?: boolean;
};

type BadgeStyle = { bg: string; border: string; text: string };

function currencyBadgeStyle(code: string): BadgeStyle {
  switch (code) {
    case "USD":
      return { bg: "#ECFDF5", border: "#A7F3D0", text: "#047857" };
    case "IDR":
      return { bg: "#EFF6FF", border: "#BFDBFE", text: "#1D4ED8" };
    case "SGD":
      return { bg: "#FFF1F2", border: "#FECDD3", text: "#BE123C" };
    case "JPY":
      return { bg: "#FFFBEB", border: "#FDE68A", text: "#B45309" };
    default:
      return { bg: "#F1F5F9", border: "#CBD5E1", text: "#334155" };
  }
}

/**
 * Menampilkan biaya publikasi jurnal:
 * - Di dalam kotak: hanya kode mata uang (IDR, USD, SGD, JPY, dll.).
 * - Di luar kotak: simbol mata uang (Rp, $, S$, ¥, dll.) menyatu dengan nominal.
 */
export function FeeBadge({ amount, currency, compact = false }: Props) {
  const { t } = useT();
  const code = currency.trim().toUpperCase();
  const isFree = amount <= 0;
  const style = currencyBadgeStyle(code);

  const formatted = formatFeeWithSymbol(amount, code);
  const amountText = isFree ? `${t("Gratis")} (${formatted})` : formatted;

  return (
    <View className="flex-row flex-wrap items-center gap-1.5">
      <View
        style={{
          backgroundColor: style.bg,
          borderColor: style.border,
          borderWidth: 1,
          borderRadius: 6,
          paddingHorizontal: compact ? 6 : 7,
          paddingVertical: compact ? 1 : 2,
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            color: style.text,
            fontSize: compact ? 9 : 10,
            fontFamily: "Poppins_700Bold",
            lineHeight: compact ? 12 : 14,
          }}
        >
          {code}
        </Text>
      </View>

      <Text
        className={
          compact
            ? "font-poppins-medium text-[11px] text-primary"
            : "font-poppins-semibold text-sm text-primary"
        }
      >
        {amountText}
      </Text>
    </View>
  );
}
