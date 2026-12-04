import { Input } from "@/src/components/ui/Input";
import { LogoutDialog } from "@/src/components/ui/LogoutDialog";
import { useAuth } from "@/src/context/auth";
import { useT } from "@/src/context/language";
import { useSaved } from "@/src/context/saved";
import { showAlert } from "@/src/lib/alert";
import { parseScholarId } from "@/src/lib/format";
import { IDENTIFIER_LABEL } from "@/src/types/user";
import { useRouter } from "expo-router";
import * as WebBrowser from "expo-web-browser";
import { ChevronRight, ExternalLink, GraduationCap, LogOut, Pencil, Settings } from "lucide-react-native";
import { ReactNode, useEffect, useState } from "react";
import { Pressable, ScrollView, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

function MenuItem({ icon, label, onPress, danger }: { icon: ReactNode; label: string; onPress: () => void; danger?: boolean }) {
  return (
    <Pressable onPress={onPress} className="flex-row items-center gap-3 border-b border-line px-4 py-4 active:opacity-70">
      {icon}
      <Text className={`flex-1 font-poppins-medium text-sm ${danger ? "text-red-600" : "text-primary"}`}>{label}</Text>
      {!danger && <ChevronRight size={18} color="#7A8494" />}
    </Pressable>
  );
}

export default function Profile() {
  const router = useRouter();
  const { user, updateProfile, logout } = useAuth();
  const { saved } = useSaved();
  const { t } = useT();
  const [showLogout, setShowLogout] = useState(false);

  const [editingScholar, setEditingScholar] = useState(false);
  const [scholarInput, setScholarInput] = useState(user?.scholarId ?? "");
  const [savingScholar, setSavingScholar] = useState(false);

  useEffect(() => {
    setScholarInput(user?.scholarId ?? "");
  }, [user?.scholarId]);

  if (!user) return null;

  const showForm = editingScholar || !user.scholarId;

  async function handleSaveScholar() {
    const cleaned = parseScholarId(scholarInput);
    setSavingScholar(true);
    try {
      await updateProfile({ scholarId: cleaned });
      setEditingScholar(false);
      showAlert(
        t("Berhasil"),
        cleaned ? t("ID Google Scholar berhasil disimpan.") : t("ID Google Scholar berhasil dihapus."),
      );
    } catch {
      showAlert(t("Gagal"), t("Gagal menyimpan ID Google Scholar."));
    } finally {
      setSavingScholar(false);
    }
  }

  async function handleLogout() {
    const currentRole = user?.role;
    await logout();
    setShowLogout(false);
    if (currentRole) {
      router.replace({ pathname: "/login", params: { role: currentRole } });
    } else {
      router.replace("/login");
    }
  }

  return (
    <SafeAreaView className="flex-1 bg-surface" edges={["top"]}>
      <ScrollView
        contentContainerClassName="px-5 pb-32 pt-2"
        contentContainerStyle={{ width: "100%", maxWidth: 640, alignSelf: "center" }}
        showsVerticalScrollIndicator={false}
      >
        <Text className="font-poppins-bold text-2xl text-primary">{t("Profil")}</Text>

        <View className="mt-5 items-center rounded-2xl bg-white p-6">
          <View className="h-20 w-20 items-center justify-center rounded-full bg-primary">
            <Text className="font-poppins-bold text-3xl text-white">{user.name.charAt(0).toUpperCase()}</Text>
          </View>
          <Text className="mt-3 text-center font-poppins-bold text-lg text-primary">{user.name}</Text>
          <View className="mt-1 rounded-full bg-info-bg px-3 py-1">
            <Text className="font-poppins-semibold text-[11px] text-info">{t(user.role)}</Text>
          </View>
          <Text className="mt-2 font-poppins text-xs text-muted">
            {t(IDENTIFIER_LABEL[user.role])}: {user.identifier}
          </Text>
          {user.studyProgram ? <Text className="font-poppins text-xs text-muted">{t(user.studyProgram)}</Text> : null}
          <Text className="mt-3 font-poppins text-xs text-muted">{t("{n} penelitian tersimpan", { n: saved.length })}</Text>
        </View>

        {/* Bagian ID Google Scholar */}
        <View className="mt-5 rounded-2xl bg-white p-5">
          <View className="flex-row items-center justify-between">
            <View className="flex-row items-center gap-2">
              <GraduationCap size={18} color="#1F3F6E" />
              <Text className="font-poppins-bold text-sm text-primary">{t("ID Google Scholar")}</Text>
            </View>
            {user.scholarId && !editingScholar ? (
              <Pressable
                onPress={() => {
                  setScholarInput(user.scholarId ?? "");
                  setEditingScholar(true);
                }}
                hitSlop={8}
              >
                <Text className="font-poppins-semibold text-xs text-info">{t("Ubah")}</Text>
              </Pressable>
            ) : null}
          </View>

          {showForm ? (
            <View className="mt-3 gap-2.5">
              <Text className="font-poppins text-xs leading-5 text-muted">
                {t("Masukkan ID atau tautan profil Google Scholar Anda (contoh: ?user=ID_SCHOLAR).")}
              </Text>
              <Input
                placeholder={t("Contoh: A1B2C3D4E5F6 atau tautan Scholar")}
                value={scholarInput}
                onChangeText={setScholarInput}
                autoCapitalize="none"
                autoCorrect={false}
              />
              <View className="flex-row gap-2">
                {user.scholarId ? (
                  <Pressable
                    onPress={() => {
                      setScholarInput(user.scholarId ?? "");
                      setEditingScholar(false);
                    }}
                    className="h-10 flex-1 items-center justify-center rounded-lg border border-field bg-white active:opacity-80"
                  >
                    <Text className="font-poppins-semibold text-xs text-primary">{t("Batal")}</Text>
                  </Pressable>
                ) : null}
                <Pressable
                  onPress={handleSaveScholar}
                  disabled={savingScholar}
                  className={`h-10 flex-1 items-center justify-center rounded-lg bg-primary active:opacity-80 ${
                    savingScholar ? "opacity-60" : ""
                  }`}
                >
                  <Text className="font-poppins-semibold text-xs text-white">
                    {savingScholar ? t("Menyimpan...") : t("Simpan ID Scholar")}
                  </Text>
                </Pressable>
              </View>
            </View>
          ) : (
            <View className="mt-3 flex-row items-center justify-between rounded-xl border border-line bg-surface px-3.5 py-2.5">
              <Text className="flex-1 font-poppins-semibold text-sm text-primary">{user.scholarId}</Text>
              <Pressable
                onPress={() =>
                  WebBrowser.openBrowserAsync(
                    `https://scholar.google.com/citations?user=${encodeURIComponent(user.scholarId ?? "")}`,
                  )
                }
                hitSlop={8}
                className="flex-row items-center gap-1"
              >
                <Text className="font-poppins-medium text-xs text-info">{t("Buka")}</Text>
                <ExternalLink size={13} color="#1A6FE0" />
              </Pressable>
            </View>
          )}
        </View>

        <View className="mt-5 overflow-hidden rounded-2xl bg-white">
          <MenuItem icon={<Pencil size={18} color="#1F3F6E" />} label={t("Edit Profil")} onPress={() => router.push("/edit-profile")} />
          <MenuItem icon={<Settings size={18} color="#1F3F6E" />} label={t("Pengaturan")} onPress={() => router.push("/settings")} />
          <MenuItem
            icon={<LogOut size={18} color="#DC2626" />}
            label={t("Keluar")}
            danger
            onPress={() => setShowLogout(true)}
          />
        </View>
      </ScrollView>

      <LogoutDialog
        visible={showLogout}
        onCancel={() => setShowLogout(false)}
        onConfirm={handleLogout}
      />
    </SafeAreaView>
  );
}
