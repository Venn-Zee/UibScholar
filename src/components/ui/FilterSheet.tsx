import { useT } from "@/src/context/language";
import { X } from "lucide-react-native";
import {
  createContext,
  ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import {
  Animated,
  Easing,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";

type SheetOverlayValue = {
  openOverlay: (owner: string, node: ReactNode, onDismiss: () => void) => void;
  closeOverlay: (owner: string) => void;
};

const SheetOverlayContext = createContext<SheetOverlayValue | null>(null);

/** Dipakai oleh MultiSelect / Select di dalam FilterSheet agar tidak menumpuk Modal. */
export function useSheetOverlay() {
  return useContext(SheetOverlayContext);
}

type Props = {
  visible: boolean;
  title: string;
  onClose: () => void;
  onReset: () => void;
  onApply: () => void;
  children: ReactNode;
};

const SLIDE_DISTANCE = 480;

/**
 * Pop-up filter bottom sheet dengan animasi slide-up dan backdrop fade yang seragam
 * untuk filter artikel, filter peneliti/pengguna, dan filter jurnal.
 */
export function FilterSheet({
  visible,
  title,
  onClose,
  onReset,
  onApply,
  children,
}: Props) {
  const { t } = useT();
  const insets = useSafeAreaInsets();
  const [mounted, setMounted] = useState(visible);
  const mountedRef = useRef(visible);
  const [overlay, setOverlay] = useState<{
    owner: string;
    node: ReactNode;
    onDismiss: () => void;
  } | null>(null);

  const openOverlay = useCallback((owner: string, node: ReactNode, onDismiss: () => void) => {
    setOverlay({ owner, node, onDismiss });
  }, []);

  const closeOverlay = useCallback((owner: string) => {
    setOverlay((prev) => (prev?.owner === owner ? null : prev));
  }, []);

  const overlayCtx = useMemo(
    () => ({ openOverlay, closeOverlay }),
    [openOverlay, closeOverlay],
  );

  const backdropOpacity = useRef(new Animated.Value(0)).current;
  const translateY = useRef(new Animated.Value(SLIDE_DISTANCE)).current;
  const useNative = Platform.OS !== "web";

  useEffect(() => {
    if (visible) {
      mountedRef.current = true;
      setMounted(true);
      backdropOpacity.setValue(0);
      translateY.setValue(SLIDE_DISTANCE);
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 1,
          duration: 220,
          easing: Easing.out(Easing.quad),
          useNativeDriver: useNative,
        }),
        Animated.timing(translateY, {
          toValue: 0,
          duration: 260,
          easing: Easing.out(Easing.cubic),
          useNativeDriver: useNative,
        }),
      ]).start();
    } else if (mountedRef.current) {
      Animated.parallel([
        Animated.timing(backdropOpacity, {
          toValue: 0,
          duration: 180,
          easing: Easing.in(Easing.quad),
          useNativeDriver: useNative,
        }),
        Animated.timing(translateY, {
          toValue: SLIDE_DISTANCE,
          duration: 200,
          easing: Easing.in(Easing.cubic),
          useNativeDriver: useNative,
        }),
      ]).start(({ finished }) => {
        if (finished) {
          mountedRef.current = false;
          setMounted(false);
          setOverlay(null);
        }
      });
    }
  }, [visible, backdropOpacity, translateY, useNative]);

  if (!mounted) return null;

  return (
    <Modal
      visible={mounted}
      transparent
      animationType="none"
      onRequestClose={overlay ? overlay.onDismiss : onClose}
    >
      <SheetOverlayContext.Provider value={overlayCtx}>
        <KeyboardAvoidingView
          behavior={Platform.OS === "ios" ? "padding" : undefined}
          style={{ flex: 1, justifyContent: "flex-end" }}
        >
          {/* Backdrop redup dengan animasi fade */}
          <Animated.View
            style={[
              StyleSheet.absoluteFill,
              { backgroundColor: "rgba(0,0,0,0.35)", opacity: backdropOpacity },
            ]}
          >
            <Pressable style={StyleSheet.absoluteFill} onPress={onClose} />
          </Animated.View>

          {/* Bottom sheet pop-up dengan animasi slide-up */}
          <Animated.View
            style={{
              transform: [{ translateY }],
              backgroundColor: "#FFFFFF",
              borderTopLeftRadius: 24,
              borderTopRightRadius: 24,
              paddingBottom: Math.max(insets.bottom, 16) + 8,
              paddingHorizontal: 20,
              paddingTop: 12,
              maxHeight: "86%",
              width: "100%",
              maxWidth: 600,
              alignSelf: "center",
            }}
          >
            {/* Garis pegangan atas */}
            <View
              style={{
                width: 40,
                height: 4,
                borderRadius: 999,
                backgroundColor: "#CBD5E1",
                alignSelf: "center",
                marginBottom: 12,
              }}
            />

            {/* Header: Tutup | Judul | Atur Ulang */}
            <View style={{ flexDirection: "row", alignItems: "center", marginBottom: 18 }}>
              <Pressable onPress={onClose} hitSlop={10} style={{ width: 64 }}>
                <X size={22} color="#1F3F6E" />
              </Pressable>
              <Text
                numberOfLines={1}
                style={{ flex: 1, textAlign: "center", fontSize: 16, color: "#1F3F6E" }}
                className="font-poppins-bold"
              >
                {t(title)}
              </Text>
              <Pressable
                onPress={onReset}
                hitSlop={10}
                style={{ width: 64, alignItems: "flex-end" }}
              >
                <Text className="font-poppins-medium text-xs" style={{ color: "#F5B301" }}>
                  {t("Atur Ulang")}
                </Text>
              </Pressable>
            </View>

            <ScrollView
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
              contentContainerStyle={{ gap: 16, paddingBottom: 16 }}
            >
              {children}
            </ScrollView>

            {/* Tombol Terapkan */}
            <Pressable
              onPress={onApply}
              style={{
                height: 50,
                marginTop: 8,
                backgroundColor: "#1F3F6E",
                borderRadius: 14,
                alignItems: "center",
                justifyContent: "center",
              }}
              className="active:opacity-90"
            >
              <Text className="font-poppins-bold text-base text-white">{t("Terapkan")}</Text>
            </Pressable>
          </Animated.View>

          {/* Lapisan portal untuk dropdown MultiSelect di dalam FilterSheet */}
          {overlay ? (
            <View style={[StyleSheet.absoluteFill, { zIndex: 20 }]} pointerEvents="box-none">
              {overlay.node}
            </View>
          ) : null}
        </KeyboardAvoidingView>
      </SheetOverlayContext.Provider>
    </Modal>
  );
}
