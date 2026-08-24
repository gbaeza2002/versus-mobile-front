import React from "react";
import { View, Text, StyleSheet, ScrollView } from "react-native";
import { useRouter } from "expo-router";
import ChallengeCard from "@/features/challenges/components/ChallengeCard";

export default function ChallengesScreen() {
  const router = useRouter();

  const handleOpenPushupCamera = () => {
    router.push("/camera");
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Desafíos</Text>
      <Text style={styles.subtitle}>
        Selecciona un desafío y usa tu cámara para registrar tus repeticiones.
      </Text>

      <ScrollView
        contentContainerStyle={styles.list}
        showsVerticalScrollIndicator={false}
      >
        <ChallengeCard
          title="Flexiones de brazos"
          description="Ponte a prueba haciendo la mayor cantidad de flexiones. La cámara detectará tus repeticiones."
          icon="fitness-outline"
          onPress={handleOpenPushupCamera}
        />
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: "#f8f9fa",
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#111827",
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 14,
    color: "#6b7280",
    marginBottom: 24,
  },
  list: {
    paddingBottom: 40,
  },
});
