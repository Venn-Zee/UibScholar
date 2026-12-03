import { useT } from "@/src/context/language";
import { Currency } from "@/src/data/journals";
import { formatFeeAmount } from "@/src/lib/format";
import { DollarSign } from "lucide-react-native";
import { Text, View } from "react-native";

type Props = {
  amount: number;
  currency: Currency;
  compact?: boolean;
};

/**
 * Menampilkan biaya publikasi jurnal beserta logo/badge mata uang USD atau IDR.
 */
export function FeeBadge({ amount, currency, compact = false }: Props) {
  const { t } = useT();
  const isUsd = currency === "USD";
  const isFree = amount <= 0;

  const badgeBg = isUsd ? "#ECFDF5" : "#EFF6FF";
  const badgeBorder = isUsd ? "#A7F3D0" : "#BFDBFE";
  const badgeColor = isUsd ? "#047857" : "#1D4ED8";

  const amountText = isFree
    ? `${t("Gratis")} (${isUsd ? "$0" : "Rp 0"})`
    : isUsd
      ? `$${formatFeeAmount(amount, "USD")}`
      : `Rp ${formatFeeAmount(amount, "IDR")}`;

  return (
    <View className="flex-row flex-wrap items-center gap-1.5">
      <View
        style={{
          backgroundColor: badgeBg,
          borderColor: badgeBorder,
          borderWidth: 1,
          borderRadius: 6,
          paddingHorizontal: compact ? 5 : 6,
          paddingVertical: compact ? 1 : 2,
          flexDirection: "row",
          alignItems: "center",
          gap: 2,
        }}
      >
        {isUsd ? (
          <DollarSign size={compact ? 10 : 12} color={badgeColor} strokeWidth={2.6} />
        ) : (
          <Text
            style={{
              color: badgeColor,
              fontSize: compact ? 9 : 10,
              fontFamily: "Poppins_700Bold",
              lineHeight: compact ? 12 : 14,
            }}
          >
            Rp
          </Text>
        )}
        <Text
          style={{
            color: badgeColor,
            fontSize: compact ? 9 : 10,
            fontFamily: "Poppins_700Bold",
            lineHeight: compact ? 12 : 14,
          }}
        >
          {currency}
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
