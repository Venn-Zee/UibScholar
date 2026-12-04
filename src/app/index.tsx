import { useAuth } from "@/src/context/auth";
import { Image } from "expo-image";
import { useRouter } from "expo-router";
import { useEffect } from "react";
import { Text, View } from "react-native";

export default function Splash() {
  const router = useRouter();
  const { user, loading } = useAuth();

  useEffect(() => {
    if (loading) return;
    const timer = setTimeout(() => {
      if (!user) {
        router.replace("/welcome");
      } else if (user.role === "Umum" || user.approvalStatus === "approved") {
        router.replace("/(tabs)/home" as never);
      } else {
        router.replace("/approval");
      }
    }, 1000);
    return () => clearTimeout(timer);
  }, [loading, user, router]);

  return (
    <View className="flex-1 items-center justify-center bg-surface">
      <Image
        source={require("@/assets/images/logo_uib.webp")}
        style={{ width: 141, height: 128 }}
        contentFit="contain"
      />
      <Text className="mt-4 font-poppins-bold text-3xl text-primary">UIBScholar</Text>
    </View>
  );
}
