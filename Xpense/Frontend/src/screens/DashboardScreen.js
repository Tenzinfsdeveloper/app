// =============================================
//  DASHBOARD SCREEN (Dynamic + Safe Charts + Notifications)
// =============================================

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  Dimensions,
  TouchableOpacity,
  Image,
  Modal,
  TextInput,
  ActivityIndicator,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import { Ionicons } from "@expo/vector-icons";
import { LineChart, PieChart } from "react-native-chart-kit";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import Icon from "react-native-vector-icons/FontAwesome";
import CustomFooter from "../components/CustomFooter";
import { BASE_URL } from "../config/api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

// Backend
// const BASE_URL = "http://192.168.1.202:8000";

// Cloudinary upload for profile image
const uploadProfileToCloudinary = async (uri) => {
  try {
    const data = new FormData();
    data.append("file", { uri, type: "image/jpeg", name: "profile.jpg" });
    data.append("upload_preset", "Expenses");
    data.append("cloud_name", "doim5kelx");
    data.append("folder", "users/profiles/");

    const res = await fetch(
      "https://api.cloudinary.com/v1_1/doim5kelx/image/upload",
      { method: "POST", body: data }
    );
    const cloudData = await res.json();
    return cloudData.secure_url || null;
  } catch (err) {
    console.log("Cloudinary error:", err);
    return null;
  }
};

// Color palette for categories
const SAFE_COLORS = [
  "#F4B400",
  "#DB4437",
  "#FF6D00",
  "#0F9D58",
  "#4285F4",
  "#9C27B0",
  "#03A9F4",
  "#8BC34A",
  "#FFC107",
  "#FF5722",
  "#795548",
  "#607D8B",
];

const scale = (size) => (SCREEN_WIDTH / 375) * size;

export default function DashboardScreen({ navigation, route }) {
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [savingPlans, setSavingPlans] = useState([]);
  const [loading, setLoading] = useState(false);

  // Profile modal
  const [profileModalVisible, setProfileModalVisible] = useState(false);
  const [profileImage, setProfileImage] = useState(
    "https://i.pravatar.cc/150?img=32"
  );
  const [userName, setUserName] = useState("User");
  const [userEmail, setUserEmail] = useState("example@gmail.com");
  const [savingProfile, setSavingProfile] = useState(false);

  // Expand sections
  const [showAllOverview, setShowAllOverview] = useState(false);
  const [showAllPieCategories, setShowAllPieCategories] = useState(false);
  const [showAllSavings, setShowAllSavings] = useState(false);

  // Helper: little “no data” block
  const NoDataBlock = ({ icon = "alert-circle-outline", text }) => (
    <View style={{ alignItems: "center", paddingVertical: 18 }}>
      <Ionicons name={icon} size={40} color="#cfcfcf" />
      <Text style={{ marginTop: 6, color: "#777" }}>{text}</Text>
    </View>
  );

  // ==========================
  // Fetch all dashboard data
  // ==========================
  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("access_token");
      if (!token) return;

      // Categories
      const catRes = await fetch(`${BASE_URL}/categories/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const catData = await catRes.json();
      const safeCats = Array.isArray(catData) ? catData : [];
      setCategories(safeCats);

      // Expenses
      const expRes = await fetch(`${BASE_URL}/expenses/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const expData = await expRes.json();
      const safeExps = Array.isArray(expData) ? expData : [];
      setExpenses(safeExps);

      // Saving Plans
      const planRes = await fetch(`${BASE_URL}/saving-plans/`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const planData = await planRes.json();
      const safePlans = Array.isArray(planData) ? planData : [];
      setSavingPlans(safePlans);

      // User profile
      const userRes = await fetch(`${BASE_URL}/users/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const user = await userRes.json();
      setUserName(user.name || "User");
      setUserEmail(user.email || "example@gmail.com");
      setProfileImage(user.profile_image || profileImage);

      // ---------- 🔔 NOTIFICATION LOGIC ----------
      const notifications = generateNotifications(
        safeCats,
        safeExps,
        safePlans
      );

      // Save notifications for NotificationScreen
      await AsyncStorage.setItem(
        "notifications",
        JSON.stringify(notifications)
      );

      // Update notification badge in AppNavigator (if function passed)
      route?.params?.updateNotificationCount?.(notifications.length);
      // -------------------------------------------
    } catch (err) {
      console.log("Dashboard fetch error:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // open profile from navigation param if needed
  useEffect(() => {
    if (route?.params?.showProfileModal) {
      setProfileModalVisible(true);
      navigation.setParams({ showProfileModal: false });
    }
  }, [route?.params]);

  // ==========================
  // Calculations
  // ==========================
  const totalSpent = expenses.reduce(
    (sum, e) => sum + Number(e.amount || 0),
    0
  );

  // budgets per category
  const budgets = categories.map((c) => ({
    category: c.name || "Unknown",
    icon: c.icon || "tag",
    limit: Number(c.budget || 0),
    spent: expenses
      .filter((e) => e.category?.id === c.id)
      .reduce((sum, e) => sum + Number(e.amount || 0), 0),
  }));

  // Overview visible categories
  const overviewBudgets = showAllOverview ? budgets : budgets.slice(0, 3);

  // ==========================
  // LineChart (last 6 months)
  // ==========================
  const buildMonthlySeries = () => {
    if (!expenses.length) {
      return {
        labels: ["Jan", "Feb", "Mar", "Apr", "May", "Jun"],
        values: [0, 0, 0, 0, 0, 0],
      };
    }

    const now = new Date();
    const labels = [];
    const values = [];

    // last 6 months, oldest first
    for (let i = 5; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
      const label = d.toLocaleString("default", { month: "short" });
      labels.push(label);

      const sum = expenses.reduce((acc, e) => {
        if (!e.created_at) return acc;
        const dt = new Date(e.created_at);
        if (
          dt.getFullYear() === d.getFullYear() &&
          dt.getMonth() === d.getMonth()
        ) {
          return acc + Number(e.amount || 0);
        }
        return acc;
      }, 0);

      values.push(sum);
    }

    return { labels, values };
  };

  const monthlySeries = buildMonthlySeries();

  // ==========================
  // PieChart data (SAFE)
  // ==========================
  const rawPieData = Array.isArray(budgets)
    ? budgets
        .filter(
          (b) =>
            b &&
            typeof b.spent === "number" &&
            !Number.isNaN(b.spent) &&
            b.spent > 0
        )
        .map((b, i) => ({
          name: b.category || "Unknown",
          population: Number(b.spent),
          color: SAFE_COLORS[i % SAFE_COLORS.length],
          legendFontColor: "#222",
          legendFontSize: 14,
        }))
    : [];

  // remove any accidental undefined values
  const safePieData = rawPieData.filter(
    (item) => item && typeof item.color === "string"
  );

  // ==========================
  // 🔔 GENERATE NOTIFICATIONS (80% & 100%)
  // ==========================
  const generateNotifications = (categories, expenses, savingPlans) => {
    let list = [];

    // CATEGORY BUDGET ALERTS (80% + 100%)
    categories.forEach((cat) => {
      const limit = Number(cat.budget || 0);
      if (!limit || limit <= 0) return;

      const spent = expenses
        .filter((e) => e.category?.id === cat.id)
        .reduce((sum, e) => sum + Number(e.amount || 0), 0);

      const ratio = spent / limit;

      if (ratio >= 1) {
        // 100% or exceeded
        list.push({
          id: `budget-full-${cat.id}`,
          type: "budget",
          level: "full", // 100%
          category: cat.name,
          limit,
          spent,
        });
      } else if (ratio >= 0.8) {
        // 80% reached
        list.push({
          id: `budget-80-${cat.id}`,
          type: "budget",
          level: "near", // 80%
          category: cat.name,
          limit,
          spent,
        });
      }
    });

    // SAVING PLAN ALERTS (80% + 100%)
    savingPlans.forEach((plan) => {
      const saved = Number(plan.saved_amount || 0);
      const target = Number(plan.target_amount || 0);
      if (!target || target <= 0) return;

      const ratio = saved / target;

      if (ratio >= 1) {
        // goal completed
        list.push({
          id: `saving-full-${plan.id}`,
          type: "saving",
          level: "full", // 100%
          goal: plan.goal,
          savedAmount: saved,
          targetAmount: target,
        });
      } else if (ratio >= 0.8) {
        // 80% reached
        list.push({
          id: `saving-80-${plan.id}`,
          type: "saving",
          level: "near", // 80%
          goal: plan.goal,
          savedAmount: saved,
          targetAmount: target,
        });
      }
    });

    // Optional static info
    list.push({
      id: "info-1",
      type: "info",
      message: "A new update is available.",
    });

    return list;
  };

  // ==========================
  // Profile modal helpers
  // ==========================
  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) {
      setProfileImage(result.assets[0].uri);
    }
  };

  const saveProfile = async () => {
    try {
      setSavingProfile(true);
      const token = await AsyncStorage.getItem("access_token");
      if (!token) return;

      let finalImageUrl = profileImage;
      if (profileImage.startsWith("file:")) {
        const uploaded = await uploadProfileToCloudinary(profileImage);
        if (uploaded) finalImageUrl = uploaded;
      }

      await fetch(`${BASE_URL}/users/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: userName,
          profile_image: finalImageUrl,
        }),
      });

      setProfileModalVisible(false);
    } catch (err) {
      console.log("Save profile error:", err);
    } finally {
      setSavingProfile(false);
    }
  };

  // ==========================
  // Render helpers
  // ==========================
  const renderOverviewCard = () => (
    <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.cardBorder}>
      <View style={styles.categoryCard}>
        <View style={[styles.categoryHeader, { marginBottom: 12 }]}>
          <Text style={styles.categorySubtitle}>This Month</Text>
          <TouchableOpacity onPress={() => setShowAllOverview((prev) => !prev)}>
            <Text style={styles.linkText}>
              {showAllOverview ? "Show Less" : "View All"}
            </Text>
          </TouchableOpacity>
        </View>

        <Text style={styles.categoryAmount}>Nu {totalSpent}</Text>
        {/* you can compute % change later; for now static */}
        <Text style={styles.categoryChange}>+15%</Text>

        {overviewBudgets.length === 0 ? (
          <NoDataBlock text="No category budgets yet" />
        ) : (
          overviewBudgets.map((b, i) => {
            const progress =
              b.limit > 0 ? Math.min((b.spent / b.limit) * 100, 100) : 0;
            return (
              <View key={`${b.category}-${i}`} style={{ marginTop: 12 }}>
                <View style={styles.categoryRow}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Icon
                      name={b.icon || "tag"}
                      size={18}
                      color={SAFE_COLORS[i % SAFE_COLORS.length]}
                    />

                    <Text style={[styles.categoryLabel, { marginLeft: 8 }]}>
                      {b.category}
                    </Text>
                  </View>
                  <Text style={styles.categoryValue}>Nu {b.spent}</Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${progress}%`,
                        backgroundColor: SAFE_COLORS[i % SAFE_COLORS.length],
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })
        )}
      </View>
    </LinearGradient>
  );

  const renderTrendsCard = () => (
    <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.cardBorder}>
      <View style={styles.categoryCard}>
        <View style={styles.categoryHeader}>
          <View>
            <Text style={styles.categorySubtitle}>Last 6 Months</Text>
            <Text style={styles.categoryAmount}>
              Nu{" "}
              {monthlySeries.values.reduce((sum, v) => sum + Number(v || 0), 0)}
            </Text>
          </View>
          <Text style={styles.categoryChange}>+5%</Text>
        </View>

        <LineChart
          data={{
            labels: monthlySeries.labels,
            datasets: [{ data: monthlySeries.values }],
          }}
          width={SCREEN_WIDTH - 60}
          height={180}
          yAxisLabel="Nu "
          chartConfig={{
            backgroundColor: "#FFF3E0",
            backgroundGradientFrom: "#FFF3E0",
            backgroundGradientTo: "#FFF3E0",
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(255, 167, 38, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(0,0,0,${opacity})`,
            propsForDots: {
              r: "4",
              strokeWidth: "2",
              stroke: "#FFA726",
            },
          }}
          bezier
          style={{ marginVertical: 8, borderRadius: 12 }}
        />
      </View>
    </LinearGradient>
  );

  // ==========================
  // EMPTY DASHBOARD UI (when no data)
  // ==========================
  const renderEmptyDashboard = () => (
    <View style={{ marginTop: 10 }}>
      {/* WELCOME CARD */}
      <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.cardBorder}>
        <View style={styles.categoryCardSame}>
          <Text style={styles.emptyTitle}>Welcome 👋</Text>
          <Text style={styles.emptyText}>
            Start tracking your spending and goals
          </Text>
        </View>
      </LinearGradient>

      {/* EMPTY LINE CHART CARD */}
      <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.cardBorder}>
        <View style={styles.categoryCardSame}>
          <Text style={styles.emptyCardHeader}>Last 6 Months</Text>

          <View style={styles.emptyBox}>
            <Ionicons name="stats-chart-outline" size={55} color="#e0b77e" />
            <Text style={styles.emptyBoxText}>No data yet</Text>
          </View>
        </View>
      </LinearGradient>

      {/* EMPTY PIE CHART CARD */}
      <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.cardBorder}>
        <View style={styles.categoryCardSame}>
          <Text style={styles.emptyCardHeader}>Spending by Category</Text>

          <View style={styles.emptyBox}>
            <Ionicons name="pie-chart-outline" size={60} color="#e0b77e" />
            <Text style={styles.emptyBoxText}>No spending yet</Text>
          </View>
        </View>
      </LinearGradient>

      {/* EMPTY SAVING PLANS CARD */}
      <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.cardBorder}>
        <View style={styles.categoryCardSame}>
          <Text style={styles.emptyCardHeader}>Saving Plans</Text>

          <View style={styles.emptyBox}>
            <Ionicons name="wallet-outline" size={60} color="#e0b77e" />
            <Text style={styles.emptyBoxText}>No saving plans yet</Text>
          </View>
        </View>
      </LinearGradient>

      {/* CTA BUTTON */}
      <TouchableOpacity onPress={() => navigation.navigate("Add")}>
        <LinearGradient
          colors={["#FFA726", "#FFD54F"]}
          style={styles.emptyButton}
        >
          <Text style={styles.emptyButtonText}>Add Your First Expense</Text>
        </LinearGradient>
      </TouchableOpacity>
    </View>
  );

  const renderPieChartCard = () => {
    const visibleBudgets = showAllPieCategories ? budgets : budgets.slice(0, 3);

    return (
      <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.cardBorder}>
        <View style={styles.categoryCard}>
          <Text style={[styles.categorySubtitle, { marginBottom: 12 }]}>
            Spending by Category
          </Text>

          {safePieData.length === 0 ? (
            <NoDataBlock icon="pie-chart-outline" text="No spending data yet" />
          ) : (
            <PieChart
              data={safePieData}
              width={SCREEN_WIDTH - 60}
              height={180}
              accessor="population"
              backgroundColor="transparent"
              paddingLeft="15"
              absolute
              chartConfig={{
                color: (opacity = 1) => `rgba(0,0,0,${opacity})`,
              }}
            />
          )}

          {visibleBudgets.map((b, i) => {
            const spent = b.spent;
            const limit = b.limit;
            const progress =
              limit > 0 ? Math.min((spent / limit) * 100, 100) : 0;

            return (
              <View key={`${b.category}-${i}`} style={{ marginTop: 12 }}>
                <View style={styles.categoryRow}>
                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Icon
                      name={b.icon || "tag"}
                      size={18}
                      color={SAFE_COLORS[i % SAFE_COLORS.length]}
                    />

                    <Text
                      style={[
                        styles.categoryLabel,
                        { marginLeft: 8, fontWeight: "600" },
                      ]}
                    >
                      {b.category}
                    </Text>
                  </View>
                  <Text style={styles.categoryValue}>
                    Nu {spent} / Nu {limit}
                  </Text>
                </View>
                <View style={styles.progressBarBg}>
                  <View
                    style={[
                      styles.progressBarFill,
                      {
                        width: `${progress}%`,
                        backgroundColor: SAFE_COLORS[i % SAFE_COLORS.length],
                      },
                    ]}
                  />
                </View>
              </View>
            );
          })}

          {budgets.length > 3 && (
            <TouchableOpacity
              onPress={() => setShowAllPieCategories((prev) => !prev)}
              style={{ marginTop: 10, alignItems: "center" }}
            >
              <Text style={styles.linkText}>
                {showAllPieCategories ? "Show Less" : "More"}
              </Text>
            </TouchableOpacity>
          )}
        </View>
      </LinearGradient>
    );
  };

  const renderSavingPlansCard = () => {
    const visiblePlans = showAllSavings ? savingPlans : savingPlans.slice(0, 2);

    return (
      <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.cardBorder}>
        <View style={styles.categoryCard}>
          <View style={[styles.categoryHeader, { marginBottom: 12 }]}>
            <Text style={styles.categorySubtitle}>Saving Plans</Text>
            <TouchableOpacity
              onPress={() => setShowAllSavings((prev) => !prev)}
            >
              <Text style={styles.linkText}>
                {showAllSavings ? "Show Less" : "View All"}
              </Text>
            </TouchableOpacity>
          </View>

          {visiblePlans.length === 0 ? (
            <NoDataBlock text="No saving plans yet" />
          ) : (
            visiblePlans.map((plan, i) => {
              const progress =
                plan.target_amount > 0
                  ? Math.min(
                      (plan.saved_amount / plan.target_amount) * 100,
                      100
                    )
                  : 0;
              return (
                <View key={plan.id || i} style={{ marginBottom: 12 }}>
                  <View style={styles.categoryRow}>
                    <Text style={[styles.categoryLabel, { fontWeight: "600" }]}>
                      {plan.goal}
                    </Text>
                    <Text style={styles.categoryValue}>
                      Nu {plan.saved_amount} / Nu {plan.target_amount}
                    </Text>
                  </View>
                  <View style={styles.progressBarBg}>
                    <View
                      style={[
                        styles.progressBarFill,
                        {
                          width: `${progress}%`,
                          backgroundColor: SAFE_COLORS[i % SAFE_COLORS.length],
                        },
                      ]}
                    />
                  </View>
                </View>
              );
            })
          )}
        </View>
      </LinearGradient>
    );
  };

  // ==========================
  // RENDER
  // ==========================
  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* HEADER TITLE */}
        <View style={styles.header}>
          <MaskedView maskElement={<Text style={styles.title}>Dashboard</Text>}>
            <LinearGradient colors={["#FFA726", "#FFD54F"]}>
              <Text style={[styles.title, { opacity: 0 }]}>Dashboard</Text>
            </LinearGradient>
          </MaskedView>

          <Text style={styles.subtitle}>Track your spending and goals</Text>
        </View>

        {loading && (
          <ActivityIndicator
            size="large"
            color="#FFA726"
            style={{ marginBottom: 10 }}
          />
        )}

        {/* IF user has NO data → show EMPTY UI */}
        {categories.length === 0 &&
        expenses.length === 0 &&
        savingPlans.length === 0 ? (
          renderEmptyDashboard()
        ) : (
          <>
            {renderOverviewCard()}
            {renderTrendsCard()}
            {renderPieChartCard()}
            {renderSavingPlansCard()}
          </>
        )}
      </ScrollView>

      <CustomFooter navigation={navigation} activeTab="Dashboard" />

      {/* PROFILE MODAL */}
      <Modal
        animationType="fade"
        transparent
        visible={profileModalVisible}
        onRequestClose={() => setProfileModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.editProfileModal}>
            <Text style={styles.editTitle}>Edit Profile</Text>

            <View style={styles.profileImageWrapper}>
              <LinearGradient
                colors={["#FFA726", "#FFD54F"]}
                style={styles.imageGradientBorder}
              >
                <TouchableOpacity onPress={pickImage}>
                  <Image
                    source={{ uri: profileImage }}
                    style={styles.profileImage}
                  />
                  <View style={styles.cameraButton}>
                    <Ionicons name="camera" size={18} color="#fff" />
                  </View>
                </TouchableOpacity>
              </LinearGradient>
            </View>

            <Text style={styles.fieldLabel}>Full Name</Text>
            <TextInput
              style={styles.inputField}
              value={userName}
              onChangeText={setUserName}
            />

            <Text style={styles.fieldLabel}>Email</Text>
            <TextInput
              style={[styles.inputField, { backgroundColor: "#f2f2f2" }]}
              value={userEmail}
              editable={false}
            />

            <TouchableOpacity
              style={styles.saveBtnContainer}
              onPress={saveProfile}
              disabled={savingProfile}
            >
              <LinearGradient
                colors={["#FFA726", "#FFD54F"]}
                style={styles.saveBtn}
              >
                {savingProfile ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.saveBtnText}>Save Changes</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>

            <TouchableOpacity onPress={() => setProfileModalVisible(false)}>
              <Text style={styles.cancelBtn}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ==========================
// STYLES
// ==========================
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContainer: { paddingHorizontal: scale(16), paddingBottom: scale(90) },

  header: {
    alignItems: "center",
    marginTop: scale(16),
    marginBottom: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#1a1a1a",
    marginTop: 20,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
    marginTop: 6,
    textAlign: "center",
  },

  cardBorder: { borderRadius: 16, padding: 2, marginBottom: 20 },
  categoryCard: { backgroundColor: "#FFF3E0", borderRadius: 14, padding: 16 },

  categoryHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categorySubtitle: { color: "#666", fontSize: 14 },
  categoryAmount: { fontSize: 26, fontWeight: "700", color: "#111" },
  categoryChange: { color: "#0F9D58", fontWeight: "600", fontSize: 15 },

  categoryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryLabel: { fontSize: 15, color: "#222" },
  categoryValue: { fontSize: 14, fontWeight: "600", color: "#111" },

  progressBarBg: {
    height: 6,
    backgroundColor: "#FFE0B2",
    borderRadius: 6,
    marginTop: 6,
  },
  progressBarFill: { height: 6, borderRadius: 6 },

  linkText: { color: "#FFA726", fontWeight: "600" },

  // Modal styles
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },
  editProfileModal: {
    width: SCREEN_WIDTH * 0.85,
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 25,
    paddingHorizontal: 20,
    alignItems: "center",
  },
  editTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 15,
    color: "#000",
  },

  profileImageWrapper: {
    alignItems: "center",
    justifyContent: "center",
    marginBottom: 25,
  },
  imageGradientBorder: {
    padding: 2,
    borderRadius: 60,
  },
  profileImage: {
    width: 100,
    height: 100,
    borderRadius: 50,
  },
  cameraButton: {
    position: "absolute",
    bottom: 0,
    right: 0,
    backgroundColor: "#FFA726",
    borderRadius: 16,
    padding: 6,
    borderWidth: 2,
    borderColor: "#fff",
  },

  fieldLabel: {
    alignSelf: "flex-start",
    fontSize: 14,
    marginBottom: 6,
    marginLeft: 5,
    color: "#333",
  },

  inputField: {
    width: "100%",
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#FFD54F",
    borderRadius: 8,
    paddingVertical: 12,
    paddingHorizontal: 15,
    marginBottom: 15,
  },

  saveBtnContainer: {
    width: "100%",
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 10,
  },
  saveBtn: {
    paddingVertical: 14,
    alignItems: "center",
    borderRadius: 10,
  },
  saveBtnText: { color: "#fff", fontSize: 16, fontWeight: "600" },
  cancelBtn: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },

  // SAME CARD STYLE FOR ALL EMPTY CARDS
  categoryCardSame: {
    backgroundColor: "#FFF3E0",
    borderRadius: 14,
    padding: 20,
    minHeight: 160,
    justifyContent: "center",
    alignItems: "center",
  },

  emptyTitle: {
    fontSize: 22,
    fontWeight: "700",
    color: "#333",
    textAlign: "center",
  },

  emptyText: {
    fontSize: 14,
    color: "#666",
    marginTop: 6,
    textAlign: "center",
  },

  emptyCardHeader: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    marginBottom: 10,
    textAlign: "center",
  },

  emptyBox: {
    height: 120,
    width: "100%",
    borderRadius: 12,
    backgroundColor: "#FFE7C4",
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
  },

  emptyBoxText: {
    marginTop: 6,
    color: "#bba07c",
    fontSize: 14,
  },

  emptyButton: {
    paddingVertical: 14,
    marginTop: 20,
    borderRadius: 30,
    alignItems: "center",
  },

  emptyButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "700",
  },
});
