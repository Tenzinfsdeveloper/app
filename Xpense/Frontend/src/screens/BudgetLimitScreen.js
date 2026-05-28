import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import Icon from "react-native-vector-icons/FontAwesome";
import { BASE_URL } from "../config/api";

// const BASE_URL = "http://192.168.1.202:8000";

export default function BudgetLimitScreen({ navigation }) {
  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(false);
  const [showAll, setShowAll] = useState(false);

  // -----------------------------------------
  // FETCH CATEGORIES + EXPENSES
  // -----------------------------------------
  useEffect(() => {
    const loadData = async () => {
      try {
        setLoading(true);
        const token = await AsyncStorage.getItem("access_token");

        // Fetch categories
        const catRes = await fetch(`${BASE_URL}/categories/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const categoriesData = await catRes.json();

        // Fetch expenses
        const expRes = await fetch(`${BASE_URL}/expenses/`, {
          headers: { Authorization: `Bearer ${token}` },
        });
        const expensesData = await expRes.json();

        setCategories(categoriesData);
        setExpenses(expensesData);
      } catch (error) {
        console.log("Budget load error:", error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  // -----------------------------------------
  // CALCULATE SPENT PER CATEGORY
  // -----------------------------------------
  const getSpent = (categoryId) => {
    return expenses
      .filter((e) => e.category && e.category.id === categoryId)
      .reduce((sum, e) => sum + parseFloat(e.amount || 0), 0);
  };

  // -----------------------------------------
  // TOTAL SPENT (all categories)
  // -----------------------------------------
  const totalSpent = expenses.reduce(
    (sum, e) => sum + parseFloat(e.amount || 0),
    0
  );

  // -----------------------------------------
  // TOTAL BUDGET LIMIT (sum of category budgets)
  // -----------------------------------------
  const totalBudgetLimit = categories.reduce(
    (sum, c) => sum + parseFloat(c.budget || 0),
    0
  );

  // -----------------------------------------
  // SHOW ONLY 4 ITEMS, EXPAND WHEN NEEDED
  // -----------------------------------------
  const displayedCategories = showAll ? categories : categories.slice(0, 4);

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100 }}
      >
        {/* HEADER */}
        <View style={styles.header}>
          <MaskedView
            maskElement={<Text style={styles.title}>Budget Limits</Text>}
          >
            <LinearGradient colors={["#FFA726", "#FFD54F"]}>
              <Text style={[styles.title, { opacity: 0 }]}>Budget Limits</Text>
            </LinearGradient>
          </MaskedView>
          <Text style={styles.subtitle}>
            Track how much you've used from each limit
          </Text>
        </View>

        {/* LOADING */}
        {loading && (
          <ActivityIndicator
            size="large"
            color="#FFA726"
            style={{ marginVertical: 10 }}
          />
        )}

        {/* TOTAL SPENT CARD */}
        <LinearGradient
          colors={["#FFA726", "#FFD54F"]}
          style={styles.totalCardBorder}
        >
          <View style={styles.totalCard}>
            <Text style={styles.totalLabel}>Total Spent</Text>
            <Text style={styles.totalAmount}>Nu {totalSpent}</Text>

            {/* NEW — TOTAL BUDGET LIMIT */}
            <Text style={styles.totalSubLabel}>of Nu {totalBudgetLimit}</Text>
          </View>
        </LinearGradient>

        {/* CATEGORY BUDGETS */}
        <Text style={styles.label}>Your Budgets</Text>

        {categories.length === 0 ? (
          <Text style={styles.emptyText}>No categories created yet.</Text>
        ) : (
          <View style={{ marginTop: 10 }}>
            {displayedCategories.map((cat) => {
              const spent = getSpent(cat.id);
              const limit = parseFloat(cat.budget || 0);
              const progress =
                limit === 0 ? 0 : Math.min((spent / limit) * 100, 100);

              return (
                <LinearGradient
                  key={cat.id}
                  colors={["#FFA726", "#FFD54F"]}
                  style={styles.cardBorder}
                >
                  <View style={styles.card}>
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <Icon
                        name={cat.icon || "tag"}
                        size={18}
                        color="#FFA726"
                        style={{ marginRight: 10 }}
                      />
                      <Text style={styles.catName}>{cat.name}</Text>
                    </View>

                    <Text style={styles.catDesc}>
                      Nu {spent} of Nu {limit} used
                    </Text>

                    {/* PROGRESS BAR */}
                    <View style={styles.progressBar}>
                      <View
                        style={[styles.progressFill, { width: `${progress}%` }]}
                      />
                    </View>
                  </View>
                </LinearGradient>
              );
            })}

            {/* SHOW MORE / LESS */}
            {categories.length > 4 && (
              <TouchableOpacity
                onPress={() => setShowAll(!showAll)}
                style={{ alignItems: "center", marginTop: 8 }}
              >
                <Text style={{ color: "#FFA726", fontWeight: "700" }}>
                  {showAll ? "Show Less" : "Show More"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  header: { alignItems: "center", marginVertical: 20 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a" },
  subtitle: { fontSize: 16, color: "#666", textAlign: "center", marginTop: 4 },

  totalCardBorder: { borderRadius: 12, padding: 2, marginVertical: 10 },
  totalCard: {
    backgroundColor: "#FFF3E0",
    borderRadius: 10,
    paddingVertical: 18,
    alignItems: "center",
  },
  totalLabel: { fontSize: 16, fontWeight: "600", marginBottom: 6 },
  totalAmount: { fontSize: 34, fontWeight: "700", color: "#1a1a1a" },

  totalSubLabel: {
    fontSize: 16,
    fontWeight: "600",
    color: "#666",
    marginTop: 4,
    textAlign: "center",
  },

  label: {
    fontSize: 15,
    fontWeight: "700",
    marginTop: 20,
    marginBottom: 8,
    color: "#1a1a1a",
  },
  emptyText: { color: "#999", textAlign: "center", marginVertical: 10 },

  cardBorder: { borderRadius: 10, padding: 1, marginBottom: 12 },
  card: {
    backgroundColor: "#FFF3E0",
    borderRadius: 10,
    padding: 12,
  },

  catName: { fontSize: 16, fontWeight: "700", color: "#1a1a1a" },
  catDesc: { fontSize: 14, color: "#666", marginTop: 4 },

  progressBar: {
    height: 6,
    backgroundColor: "#FFE0B2",
    borderRadius: 4,
    overflow: "hidden",
    marginTop: 6,
  },
  progressFill: {
    height: "100%",
    backgroundColor: "#FFA726",
  },
});
