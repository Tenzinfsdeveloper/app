import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import {
  Ionicons,
  MaterialIcons,
  Entypo,
  FontAwesome5,
} from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function NotificationScreen({ route }) {
  const [notifications, setNotifications] = useState([]);

  // function passed from AppNavigator
  const updateNotificationCount = route.params?.updateNotificationCount;

  useEffect(() => {
    loadNotifications();
  }, []);

  // ===============================
  // LOAD NOTIFICATIONS FROM STORAGE
  // ===============================
  const loadNotifications = async () => {
    try {
      const saved = await AsyncStorage.getItem("notifications");
      const list = saved ? JSON.parse(saved) : [];

      setNotifications(list);

      if (updateNotificationCount) {
        updateNotificationCount(list.length);
      }
    } catch (err) {
      console.log("Error loading notifications:", err);
    }
  };

  // ===============================
  // REMOVE NOTIFICATION
  // ===============================
  const removeNotification = async (id) => {
    const updated = notifications.filter((n) => n.id !== id);
    setNotifications(updated);

    // update saved notifications
    await AsyncStorage.setItem("notifications", JSON.stringify(updated));

    if (updateNotificationCount) {
      updateNotificationCount(updated.length);
    }
  };

  // ===============================
  // ICONS BY CATEGORY
  // ===============================
  const iconMap = {
    Food: <Ionicons name="fast-food" size={22} color="#FF6D00" />,
    Transport: (
      <MaterialIcons name="directions-car" size={22} color="#0F9D58" />
    ),
    Entertainment: <Entypo name="game-controller" size={22} color="#F4B400" />,
    Utilities: <FontAwesome5 name="lightbulb" size={22} color="#4285F4" />,
    Shopping: <Ionicons name="bag" size={22} color="#DB4437" />,
  };

  // ===============================
  // RENDER BUDGET CARD
  // ===============================
  const renderBudgetCard = (item) => {
    const progress = (item.spent / item.limit) * 100;

    return (
      <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.cardBorder}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              {iconMap[item.category] || (
                <Ionicons name="pricetag" size={22} color="#888" />
              )}
              <Text style={styles.titleText}>
                {item.category} –{" "}
                {item.level === "near" ? "80% Used" : "Budget Exceeded"}
              </Text>
            </View>

            <TouchableOpacity onPress={() => removeNotification(item.id)}>
              <Ionicons name="close" size={22} color="#FFD700" />
            </TouchableOpacity>
          </View>

          <Text style={styles.detailsText}>
            You spent Nu {item.spent.toFixed(2)} out of Nu{" "}
            {item.limit.toFixed(2)}.
          </Text>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(progress, 100)}%` },
              ]}
            />
          </View>

          <Text style={styles.seenText}>Seen</Text>
        </View>
      </LinearGradient>
    );
  };

  // ===============================
  // RENDER SAVING PLAN CARD
  // ===============================
  const renderSavingCard = (item) => {
    const progress = (item.savedAmount / item.targetAmount) * 100;

    return (
      <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.cardBorder}>
        <View style={styles.card}>
          <View style={styles.cardHeader}>
            <Text style={styles.titleText}>
              {item.goal}{" "}
              {item.level === "near" ? "(80% Saved)" : "(Completed)"}
            </Text>

            <TouchableOpacity onPress={() => removeNotification(item.id)}>
              <Ionicons name="close" size={22} color="#FFD700" />
            </TouchableOpacity>
          </View>

          <Text style={styles.detailsText}>
            Saved Nu {item.savedAmount.toFixed(2)} of Nu{" "}
            {item.targetAmount.toFixed(2)}.
          </Text>

          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: `${Math.min(progress, 100)}%` },
              ]}
            />
          </View>

          <Text style={styles.seenText}>Seen</Text>
        </View>
      </LinearGradient>
    );
  };

  // ===============================
  // RENDER SCREEN
  // ===============================
  return (
    <View style={{ flex: 1, backgroundColor: "#fff" }}>
      <ScrollView contentContainerStyle={{ padding: 16, paddingBottom: 40 }}>
        <Text style={styles.header}>Notifications</Text>

        {notifications.length === 0 ? (
          <Text style={{ textAlign: "center", color: "#999", marginTop: 20 }}>
            No notifications yet
          </Text>
        ) : (
          notifications.map((item) => (
            <View key={item.id} style={{ marginBottom: 12 }}>
              {item.type === "info" && (
                <LinearGradient
                  colors={["#FFA726", "#FFD54F"]}
                  style={styles.cardBorder}
                >
                  <View style={styles.card}>
                    <View style={styles.cardHeader}>
                      <Text style={styles.titleText}>{item.message}</Text>
                      <TouchableOpacity
                        onPress={() => removeNotification(item.id)}
                      >
                        <Ionicons name="close" size={22} color="#FFD700" />
                      </TouchableOpacity>
                    </View>
                    <Text style={styles.seenText}>Seen</Text>
                  </View>
                </LinearGradient>
              )}

              {item.type === "budget" && renderBudgetCard(item)}
              {item.type === "saving" && renderSavingCard(item)}
            </View>
          ))
        )}
      </ScrollView>
    </View>
  );
}

// ===============================
// STYLES
// ===============================
const styles = StyleSheet.create({
  header: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginBottom: 16,
    textAlign: "center",
  },
  cardBorder: { borderRadius: 12, padding: 1 },
  card: {
    backgroundColor: "#fff",
    borderRadius: 11,
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  titleText: { fontSize: 16, fontWeight: "600", marginLeft: 6, color: "#222" },
  detailsText: { fontSize: 14, color: "#444", marginTop: 6 },
  progressBar: {
    height: 6,
    backgroundColor: "#eee",
    borderRadius: 4,
    marginTop: 8,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: "#FFA726" },
  seenText: {
    fontSize: 12,
    color: "#888",
    marginTop: 6,
    alignSelf: "flex-end",
  },
});
