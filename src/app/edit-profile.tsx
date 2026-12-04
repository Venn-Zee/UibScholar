import { Button } from "@/src/components/ui/Button";
import { Input } from "@/src/components/ui/Input";
import { ScreenHeader } from "@/src/components/ui/ScreenHeader";
import { Select } from "@/src/components/ui/Select";
import { useAuth } from "@/src/context/auth";
import { useT } from "@/src/context/language";
import { STUDY_PROGRAMS } from "@/src/data/programs";
import { showAlert } from "@/src/lib/alert";
import { parseScholarId } from "@/src/lib/format";
import { IDENTIFIER_LABEL } from "@/src/types/user";
import { useRouter } from "expo-router";
import { Lock } from "lucide-react-native";
import { useState } from "react";
import { KeyboardAvoidingView, Platform, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function LockedField({ label, value }: { label: string; value: string }) {
  return (
    <View>
      <Text className="mb-1.5 font-poppins-semibold text-sm text-primary">{label}</Text>
      <View className="h-12 flex-row items-center justify-between rounded-lg border border-line bg-[#F1F1F6] px-4">
        <Text className="font-poppins text-sm text-muted">{value}</Text>
        <Lock size={16} color="#9AA3B2" />
      </View>
    </View>
  );
}

export default function EditProfile() {
  const router = useRouter();
  const { t } = useT();
  const { user, updateProfile } = useAuth();
  const [name, setName] = useState(user?.name ?? "");
  const [email, setEmail] = useState(user?.email ?? "");
  const [program, setProgram] = useState<string | undefined>(user?.studyProgram || undefined);
  const [scholarId, setScholarId] = useState(user?.scholarId ?? "");
  const [saving, setSaving] = useState(false);

  if (!user) return null;

  async function handleSave() {
    if (!user || saving) return;
    setSaving(true);
    try {
      await updateProfile({
        name: name.trim() || user.name,
        email: email.trim(),
        studyProgram: program ?? "",
        scholarId: parseScholarId(scholarId),
      });
      if (router.canGoBack()) router.back();
      else router.replace("/(tabs)/profile" as never);
    } catch {
      showAlert(t("Gagal"), t("Gagal menyimpan perubahan profil."));
    } finally {
      setSaving(false);
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-white">
      <ScreenHeader title={t("Edit Profil")} />
      <KeyboardAvoidingView behavior={Platform.OS === "ios" ? "padding" : undefined} className="flex-1">
        <ScrollView contentContainerClassName="gap-4 px-5 pb-10" keyboardShouldPersistTaps="handled">
          <View>
            <Text className="mb-1.5 font-poppins-semibold text-sm text-primary">{t("Nama")}</Text>
            <Input placeholder={t("Nama lengkap")} value={name} onChangeText={setName} />
          </View>
          <View>
            <Text className="mb-1.5 font-poppins-semibold text-sm text-primary">Email</Text>
            <Input placeholder={t("Email")} value={email} onChangeText={setEmail} autoCapitalize="none" keyboardType="email-address" />
          </View>
          <Select label={t("Program Studi")} value={program} options={STUDY_PROGRAMS} onChange={setProgram} placeholder={t("Pilih program studi")} allowAll={false} />
          <View>
            <Text className="mb-1.5 font-poppins-semibold text-sm text-primary">{t("ID Google Scholar")}</Text>
            <Input
              placeholder={t("Contoh: A1B2C3D4E5F6 atau tautan Scholar")}
              value={scholarId}
              onChangeText={setScholarId}
              autoCapitalize="none"
              autoCorrect={false}
            />
          </View>

          {/* Role dan identitas terkunci (DEC-08): hanya bisa diubah lewat server/admin. */}
          <LockedField label={t("Peran")} value={t(user.role)} />
          <LockedField label={t(IDENTIFIER_LABEL[user.role])} value={user.identifier} />

          <View className="mt-2">
            <Button label={t("Simpan")} loading={saving} disabled={saving} onPress={handleSave} />
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}
