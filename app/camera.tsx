import React, { useState, useEffect } from "react";
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  Platform,
  ActivityIndicator,
} from "react-native";
import { useRouter } from "expo-router";
import { Ionicons } from "@expo/vector-icons";
import { SafeAreaView } from "react-native-safe-area-context";
import { useCameraPermissions } from "expo-camera";
import PushupCameraView from "@/features/challenges/components/PushupCameraView";
import { usePushupDetector } from "@/features/challenges/hooks/usePushupDetector";

export default function CameraScreen() {
  const [facing, setFacing] = useState<"front" | "back">("front");
  const [permission, requestPermission] = useCameraPermissions();
  const router = useRouter();
  const { count, stage, angle, feedback, handleMessage, resetCount } =
    usePushupDetector();

  useEffect(() => {
    if (permission && !permission.granted && permission.canAskAgain) {
      requestPermission();
    }
  }, [permission]);

  const toggleCameraFacing = () => {
    setFacing((prev) => (prev === "front" ? "back" : "front"));
  };

  const getStageColor = () => {
    switch (stage) {
      case "DOWN":
        return "#10b981"; // Verde esmeralda al llegar abajo
      case "UP":
        return "#06b6d4"; // Cyan arriba
      default:
        return "#f59e0b"; // Ámbar preparando
    }
  };

  const getStageLabel = () => {
    switch (stage) {
      case "DOWN":
        return "ABAJO (EMPUJA)";
      case "UP":
        return "ARRIBA (BAJA)";
      default:
        return "PREPARADO";
    }
  };

  if (!permission) {
    return (
      <View style={styles.centerContainer}>
        <ActivityIndicator size="large" color="#00ffcc" />
        <Text style={styles.loadingText}>Comprobando permisos de cámara...</Text>
      </View>
    );
  }

  if (!permission.granted) {
    return (
      <SafeAreaView style={styles.permissionContainer}>
        <Ionicons name="camera-outline" size={64} color="#6b7280" />
        <Text style={styles.permissionTitle}>Permiso de Cámara Requerido</Text>
        <Text style={styles.permissionMessage}>
          Para registrar y verificar tus flexiones con visión artificial, necesitamos acceso a tu cámara.
        </Text>
        <TouchableOpacity
          style={styles.primaryButton}
          onPress={requestPermission}
          activeOpacity={0.8}
        >
          <Text style={styles.primaryButtonText}>Conceder Permiso</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={styles.cancelButton}
          onPress={() => router.back()}
        >
          <Text style={styles.cancelButtonText}>Volver a Desafíos</Text>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <View style={styles.container}>
      {/* Vista de Cámara con Detector MediaPipe */}
      <PushupCameraView
        key={facing}
        facing={facing}
        onMessage={handleMessage}
      />

      {/* Capa de Información y Controles Superpuestos */}
      <SafeAreaView style={styles.overlay} pointerEvents="box-none">
        {/* Barra Superior */}
        <View style={styles.topBar}>
          <TouchableOpacity
            style={styles.iconButton}
            onPress={() => router.back()}
            activeOpacity={0.7}
          >
            <Ionicons name="close" size={24} color="#ffffff" />
          </TouchableOpacity>

          <View
            style={[
              styles.stageBadge,
              { backgroundColor: getStageColor() + "33", borderColor: getStageColor() },
            ]}
          >
            <View
              style={[styles.stageDot, { backgroundColor: getStageColor() }]}
            />
            <Text style={[styles.stageText, { color: getStageColor() }]}>
              {getStageLabel()}
            </Text>
          </View>

          <TouchableOpacity
            style={styles.iconButton}
            onPress={toggleCameraFacing}
            activeOpacity={0.7}
          >
            <Ionicons name="camera-reverse-outline" size={24} color="#ffffff" />
          </TouchableOpacity>
        </View>

        {/* Mensaje / Feedback en Tiempo Real */}
        <View style={styles.feedbackContainer} pointerEvents="none">
          <Text style={styles.feedbackText}>{feedback}</Text>
          <Text style={styles.angleText}>Ángulo Codo: {angle}°</Text>
        </View>

        {/* Barra Inferior con Contador */}
        <View style={styles.bottomBar}>
          <View style={styles.counterCard}>
            <Text style={styles.counterTitle}>REPETICIONES</Text>
            <Text style={styles.counterValue}>{count}</Text>
          </View>

          <TouchableOpacity
            style={styles.resetButton}
            onPress={resetCount}
            activeOpacity={0.8}
          >
            <Ionicons name="refresh-outline" size={22} color="#ffffff" />
            <Text style={styles.resetText}>Reiniciar</Text>
          </TouchableOpacity>
        </View>
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#000000",
  },
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#000000",
    padding: 20,
  },
  loadingText: {
    color: "#9ca3af",
    fontSize: 14,
    marginTop: 12,
  },
  permissionContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 30,
    backgroundColor: "#f9fafb",
  },
  permissionTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#111827",
    marginTop: 20,
    marginBottom: 8,
    textAlign: "center",
  },
  permissionMessage: {
    fontSize: 15,
    color: "#6b7280",
    textAlign: "center",
    lineHeight: 22,
    marginBottom: 28,
  },
  primaryButton: {
    backgroundColor: "#111827",
    paddingVertical: 14,
    paddingHorizontal: 28,
    borderRadius: 12,
    width: "100%",
    alignItems: "center",
    marginBottom: 12,
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelButton: {
    paddingVertical: 12,
    alignItems: "center",
  },
  cancelButtonText: {
    color: "#6b7280",
    fontSize: 15,
  },
  overlay: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "space-between",
    paddingHorizontal: 16,
    paddingVertical: 12,
  },
  topBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: "rgba(0, 0, 0, 0.6)",
    justifyContent: "center",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.2)",
  },
  stageBadge: {
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 8,
    borderRadius: 20,
    borderWidth: 1.5,
    gap: 6,
  },
  stageDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  stageText: {
    fontSize: 13,
    fontWeight: "bold",
    letterSpacing: 0.5,
  },
  feedbackContainer: {
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.65)",
    paddingVertical: 10,
    paddingHorizontal: 18,
    borderRadius: 14,
    alignSelf: "center",
    borderWidth: 1,
    borderColor: "rgba(255, 255, 255, 0.15)",
  },
  feedbackText: {
    color: "#ffffff",
    fontSize: 16,
    fontWeight: "700",
    textAlign: "center",
  },
  angleText: {
    color: "#9ca3af",
    fontSize: 13,
    marginTop: 2,
    fontWeight: "500",
  },
  bottomBar: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    paddingBottom: Platform.OS === "android" ? 16 : 8,
  },
  counterCard: {
    backgroundColor: "rgba(0, 0, 0, 0.8)",
    paddingVertical: 12,
    paddingHorizontal: 22,
    borderRadius: 18,
    borderWidth: 1.5,
    borderColor: "rgba(255, 255, 255, 0.25)",
    alignItems: "center",
    minWidth: 140,
  },
  counterTitle: {
    color: "#9ca3af",
    fontSize: 12,
    fontWeight: "700",
    letterSpacing: 1,
  },
  counterValue: {
    color: "#ffffff",
    fontSize: 48,
    fontWeight: "900",
    lineHeight: 54,
  },
  resetButton: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(239, 68, 68, 0.85)",
    paddingVertical: 12,
    paddingHorizontal: 18,
    borderRadius: 14,
    gap: 6,
  },
  resetText: {
    color: "#ffffff",
    fontWeight: "700",
    fontSize: 14,
  },
});
