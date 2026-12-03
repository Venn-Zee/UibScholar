import { FeeBadge } from "@/src/components/ui/FeeBadge";
import { useT } from "@/src/context/language";
import { Journal } from "@/src/data/journals";
import { abbreviateJournalIndex, formatPublishMonths, indexColor, indexLabel, indexTextColor } from "@/src/lib/format";
import { Award, BookOpen, Building2, Calendar } from "lucide-react-native";
import { Pressable, Text, View } from "react-native";

type Props = {
  journal: Journal;
  onPress?: () => void;
};

/** Kartu jurnal publikasi: gaya sama dengan ResearchCard. */
export function JournalCard({ journal, onPress }: Props) {
  const { t } = useT();
  return (
    <Pressable
      onPress={onPress}
      className="grow flex-row gap-3 rounded-2xl border border-line bg-white p-3.5 shadow-sm active:opacity-90"
    >
      {/* Kotak Index Jurnal */}
      <View
        style={{ backgroundColor: indexColor(journal.index), width: 64, height: 96, borderRadius: 12 }}
        className="items-center justify-center"
      >
        <Text style={{ color: indexTextColor(journal.index), fontSize: 22, fontFamily: "Poppins_700Bold", lineHeight: 28 }}>
          {abbreviateJournalIndex(journal.index)}
        </Text>
      </View>

      <View className="flex-1 justify-between">
        <Text numberOfLines={2} className="font-poppins-bold text-sm leading-5 text-primary">
          {journal.name}
        </Text>

        <View className="mt-1.5 flex-row items-center gap-1.5">
          <Building2 size={12} color="#7A8494" />
          <Text numberOfLines={1} className="flex-1 font-poppins text-[11px] text-muted">
            {journal.publisher}
          </Text>
        </View>
        <View className="mt-0.5 flex-row items-center gap-1.5">
          <Award size={12} color="#7A8494" />
          <Text numberOfLines={1} className="flex-1 font-poppins-semibold text-[11px] text-muted">
            {indexLabel(journal.index)}
          </Text>
        </View>
        <View className="mt-0.5 flex-row items-center gap-1.5">
          <BookOpen size={12} color="#7A8494" />
          <Text numberOfLines={1} className="flex-1 font-poppins text-[11px] text-muted">
            {t(journal.scope)}
          </Text>
        </View>
        <View className="mt-0.5 flex-row items-center gap-1.5">
          <Calendar size={12} color="#7A8494" />
          <Text numberOfLines={1} className="flex-1 font-poppins text-[11px] text-muted">
            {formatPublishMonths(journal.publishMonths, t)}
          </Text>
        </View>

        <View className="mt-2 border-t border-line/40 pt-1.5">
          <FeeBadge amount={journal.feeAmount} currency={journal.feeCurrency} compact />
        </View>
      </View>
    </Pressable>
  );
}
