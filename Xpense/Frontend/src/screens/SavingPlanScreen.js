// =============================================
//  SAVING PLAN SCREEN WITH SUCCESS MODAL
// =============================================

import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  ScrollView,
  SafeAreaView,
  Modal,
  KeyboardAvoidingView,
  Platform,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import Icon from "react-native-vector-icons/FontAwesome";
import AsyncStorage from "@react-native-async-storage/async-storage";

import GradientInput from "../components/GradientInput";
import { BASE_URL } from "../config/api";


// const BASE_URL = "http://192.168.1.202:8000";

export default function SavingPlanScreen({ navigation }) {
  const [goal, setGoal] = useState("");
  const [targetAmount, setTargetAmount] = useState("");
  const [duration, setDuration] = useState("");
  const [savedAmount, setSavedAmount] = useState("");

  const [plans, setPlans] = useState([]);

  const [modalVisible, setModalVisible] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState(null);
  const [addAmount, setAddAmount] = useState("");

  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [planToDelete, setPlanToDelete] = useState(null);

  // ⭐ Success modal states
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");

  const [showAllPlans, setShowAllPlans] = useState(false);

  // =========================================
  // FETCH PLANS
  // =========================================
  const fetchSavingPlans = async () => {
    try {
      const token = await AsyncStorage.getItem("access_token");

      const res = await fetch(`${BASE_URL}/saving-plans/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await res.json();
      if (res.ok) setPlans(data);
    } catch (err) {
      console.log("Fetch error:", err);
    }
  };

  useEffect(() => {
    fetchSavingPlans();
  }, []);

  // =========================================
  // CREATE PLAN
  // =========================================
  const handleSavePlan = async () => {
    // ------------------------------
    //  VALIDATION
    // ------------------------------

    // 1. Goal validation (letters + numbers allowed, but must contain at least one letter)
    const goalTrimmed = goal.trim();

    // Must not be empty
    if (!goalTrimmed) {
      return alert("Please enter a goal name.");
    }

    // Must be at least 2 characters
    if (goalTrimmed.length < 2) {
      return alert("Goal name must be at least 2 characters.");
    }

    // Allowed characters: letters, numbers, spaces
    const allowedChars = /^[A-Za-z0-9 ]+$/;
    if (!allowedChars.test(goalTrimmed)) {
      return alert("Goal name can only contain letters, numbers, and spaces.");
    }

    // Must contain at least one letter (to avoid goals like "12345")
    const containsLetter = /[A-Za-z]/.test(goalTrimmed);
    if (!containsLetter) {
      return alert("Goal name must contain at least one letter.");
    }

    // 2. Target amount numeric validation
    if (!targetAmount.trim()) {
      return alert("Please enter the target amount.");
    }
    if (isNaN(targetAmount) || parseFloat(targetAmount) <= 0) {
      return alert("Target amount must be a valid number greater than 0.");
    }

    const target = parseFloat(targetAmount);

    // 3. Duration validation (must be 1–12)
    if (!duration.trim()) {
      return alert("Please enter the duration in months.");
    }
    if (isNaN(duration)) {
      return alert("Duration must be numeric.");
    }

    const durationNum = parseInt(duration);

    if (durationNum < 1 || durationNum > 12) {
      return alert("Duration must be between 1 and 12 months.");
    }

    // 4. Initial Saved Amount validation
    const saved = parseFloat(savedAmount || 0);

    if (saved < 0) {
      return alert("Initial saved amount cannot be negative.");
    }
    if (isNaN(saved)) {
      return alert("Initial saved amount must be numeric.");
    }
    if (saved > target) {
      return alert("Initial saved amount cannot be more than target amount.");
    }

    // ------------------------------
    //  PASS VALIDATION → PROCEED
    // ------------------------------

    try {
      const token = await AsyncStorage.getItem("access_token");

      const res = await fetch(`${BASE_URL}/saving-plans/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          goal: goalTrimmed,
          target_amount: target,
          duration: durationNum,
          saved_amount: saved,
        }),
      });

      const data = await res.json();

      if (!res.ok) return alert(data.detail || "Failed to add plan.");

      setPlans((prev) => [...prev, data]);

      setGoal("");
      setTargetAmount("");
      setDuration("");
      setSavedAmount("");

      setSuccessMessage("Saving plan created successfully!");
      setSuccessModalVisible(true);
    } catch (err) {
      console.log("Save error:", err);
    }
  };

  // =========================================
  // DELETE PLAN
  // =========================================
  const handleDeletePlan = (planId) => {
    setPlanToDelete(planId);
    setConfirmModalVisible(true);
  };

  const confirmDeletePlan = async () => {
    try {
      const token = await AsyncStorage.getItem("access_token");

      await fetch(`${BASE_URL}/saving-plans/${planToDelete}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      setPlans((prev) => prev.filter((p) => p.id !== planToDelete));
    } catch (err) {
      console.log("Delete error:", err);
    }

    setConfirmModalVisible(false);
  };

  // =========================================
  // ADD SAVED AMOUNT
  // =========================================
  const openAddSavedModal = (plan) => {
    if (plan.saved_amount >= plan.target_amount) {
      alert("This saving goal is already completed!");
      return;
    }

    setSelectedPlan(plan);
    setAddAmount("");
    setModalVisible(true);
  };

  const handleAddSavedConfirm = async () => {
    if (!addAmount || isNaN(addAmount) || parseFloat(addAmount) <= 0) {
      return alert("Enter a valid amount.");
    }

    const amount = parseFloat(addAmount);

    if (selectedPlan.saved_amount + amount > selectedPlan.target_amount) {
      return alert("Total saved amount cannot exceed the target amount.");
    }

    try {
      const token = await AsyncStorage.getItem("access_token");

      const res = await fetch(`${BASE_URL}/saving-plans/${selectedPlan.id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ amount }),
      });

      const updated = await res.json();

      if (!res.ok) return alert(updated.detail || "Failed to update.");

      setPlans((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));

      setModalVisible(false);

      setSuccessMessage("Amount added successfully!");
      setSuccessModalVisible(true);
    } catch (err) {
      console.log("Update error:", err);
    }
  };

  // =========================================
  // SUCCESS MODAL COMPONENT
  // =========================================
  const SuccessModal = ({ visible, message, onClose }) => (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.successModalBox}>
          <LinearGradient
            colors={["#FFA726", "#FFD54F"]}
            style={styles.successCircle}
          >
            <Icon name="check" size={32} color="#fff" />
          </LinearGradient>

          <Text style={styles.successTitle}>Success</Text>
          <Text style={styles.successMessage}>{message}</Text>

          <TouchableOpacity style={styles.okButtonWrapper} onPress={onClose}>
            <LinearGradient
              colors={["#FFA726", "#FFD54F"]}
              style={styles.okButton}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  // =========================================
  // RENDER UI
  // =========================================
  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : undefined}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 140 }}
          keyboardShouldPersistTaps="always"
        >
          {/* Header */}
          <View style={styles.header}>
            <MaskedView
              maskElement={<Text style={styles.title}>Saving Plans</Text>}
            >
              <LinearGradient
                colors={["#FFA726", "#FFD54F"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
              >
                <Text style={[styles.title, { opacity: 0 }]}>Saving Plans</Text>
              </LinearGradient>
            </MaskedView>
            <Text style={styles.subtitle}>Plan and track your goals</Text>
          </View>

          {/* Existing Plans */}
          <Text style={styles.label}>Your Saving Plans</Text>

          {plans.length === 0 ? (
            <Text style={styles.emptyText}>No saving plans yet.</Text>
          ) : (
            <View style={styles.planList}>
              {(showAllPlans ? plans : plans.slice(0, 4)).map((plan) => {
                const progress = (plan.saved_amount / plan.target_amount) * 100;

                return (
                  <LinearGradient
                    key={plan.id}
                    colors={["#FFA726", "#FFD54F"]}
                    start={{ x: 0, y: 0 }}
                    end={{ x: 1, y: 1 }}
                    style={styles.planCardBorder}
                  >
                    <View style={styles.planCard}>
                      <View style={{ flex: 1 }}>
                        <Text style={styles.planGoal}>{plan.goal}</Text>

                        <Text style={styles.planDetails}>
                          Nu {plan.saved_amount} of Nu {plan.target_amount}
                        </Text>

                        <View style={styles.progressBar}>
                          <View
                            style={[
                              styles.progressFill,
                              { width: `${Math.min(progress, 100)}%` },
                            ]}
                          />
                        </View>
                      </View>

                      <View style={styles.actionButtons}>
                        {plan.saved_amount < plan.target_amount && (
                          <TouchableOpacity
                            onPress={() => openAddSavedModal(plan)}
                            style={{ marginRight: 10 }}
                          >
                            <Icon
                              name="plus-circle"
                              size={22}
                              color="#4CAF50"
                            />
                          </TouchableOpacity>
                        )}

                        <TouchableOpacity
                          onPress={() => handleDeletePlan(plan.id)}
                        >
                          <Icon name="trash" size={18} color="#FF5252" />
                        </TouchableOpacity>
                      </View>
                    </View>
                  </LinearGradient>
                );
              })}

              {/* Show More / Show Less */}
              {plans.length > 4 && (
                <TouchableOpacity
                  onPress={() => setShowAllPlans(!showAllPlans)}
                  style={{ alignItems: "center", marginTop: 8 }}
                >
                  <Text style={{ color: "#FFA726", fontWeight: "700" }}>
                    {showAllPlans ? "Show Less" : "Show More"}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}

          {/* Add New Plan */}
          <Text style={[styles.label, { marginTop: 20 }]}>
            Add New Saving Plan
          </Text>

          <GradientInput
            value={goal}
            onChangeText={setGoal}
            placeholder="Goal name"
          />

          <GradientInput
            value={targetAmount}
            onChangeText={setTargetAmount}
            placeholder="Target Amount (Nu)"
            keyboardType="numeric"
          />

          <GradientInput
            value={duration}
            onChangeText={setDuration}
            placeholder="Duration (months)"
            keyboardType="numeric"
          />

          <GradientInput
            value={savedAmount}
            onChangeText={setSavedAmount}
            placeholder="Initial Saved Amount"
            keyboardType="numeric"
          />

          <TouchableOpacity
            style={styles.saveButtonWrapper}
            onPress={handleSavePlan}
          >
            <LinearGradient
              colors={["#FFA726", "#FFD54F"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 0, y: 1 }}
              style={styles.saveButton}
            >
              <Text style={styles.saveButtonText}>Save Plan</Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Add Saving Modal */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <LinearGradient
          colors={["#FFA726", "#FFD54F"]}
          style={styles.fullModal}
        >
          <View style={styles.fullModalBox}>
            <Text style={styles.modalTitle}>
              Add Savings for "{selectedPlan?.goal}"
            </Text>

            <GradientInput
              value={addAmount}
              onChangeText={setAddAmount}
              placeholder="Enter amount (Nu)"
              keyboardType="numeric"
            />

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#FF8A80" }]}
                onPress={() => setModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>

              <LinearGradient
                colors={["#FFA726", "#FFD54F"]}
                style={styles.modalButton}
              >
                <TouchableOpacity
                  style={{ flex: 1, justifyContent: "center" }}
                  onPress={handleAddSavedConfirm}
                >
                  <Text style={styles.modalButtonText}>Add</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        </LinearGradient>
      </Modal>

      {/* Delete Plan Modal */}
      <Modal visible={confirmModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>Delete Plan</Text>
            <Text style={styles.modalMessage}>
              Are you sure you want to delete this plan?
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#FF8A80" }]}
                onPress={() => setConfirmModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>

              <LinearGradient
                colors={["#FFA726", "#FFD54F"]}
                style={styles.modalButton}
              >
                <TouchableOpacity
                  style={{ flex: 1, justifyContent: "center" }}
                  onPress={confirmDeletePlan}
                >
                  <Text style={styles.modalButtonText}>Delete</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        </View>
      </Modal>

      {/* ⭐ GLOBAL SUCCESS MODAL */}
      <SuccessModal
        visible={successModalVisible}
        message={successMessage}
        onClose={() => setSuccessModalVisible(false)}
      />
    </SafeAreaView>
  );
}

//
// --------------  STYLES  --------------
//
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },

  header: { alignItems: "center", marginTop: 20 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a" },
  subtitle: { fontSize: 14, color: "#666", marginTop: 5 },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 8,
    marginTop: 10,
  },

  emptyText: { textAlign: "center", color: "#999", marginTop: 5 },

  planList: { marginTop: 5 },

  planCardBorder: {
    borderRadius: 10,
    padding: 1,
    marginBottom: 10,
  },
  planCard: {
    backgroundColor: "#fff",
    borderRadius: 9,
    padding: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },

  planGoal: { fontSize: 16, fontWeight: "600" },
  planDetails: { fontSize: 13, color: "#666", marginTop: 3 },

  progressBar: {
    height: 6,
    backgroundColor: "#eee",
    borderRadius: 4,
    marginTop: 6,
    overflow: "hidden",
  },
  progressFill: { height: "100%", backgroundColor: "#FFA726" },

  actionButtons: { flexDirection: "row", alignItems: "center" },

  saveButtonWrapper: { borderRadius: 8, overflow: "hidden", marginTop: 10 },
  saveButton: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  saveButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  // === MODALS ===
  fullModal: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },

  fullModalBox: {
    width: "85%",
    backgroundColor: "rgba(255,255,255,0.25)",
    borderRadius: 12,
    padding: 20,
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContainer: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
  },

  modalTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 12,
    textAlign: "center",
  },

  modalMessage: { textAlign: "center", color: "#666", marginBottom: 16 },

  modalButtons: {
    flexDirection: "row",
    marginTop: 15,
    justifyContent: "space-between",
  },

  modalButton: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 8,
    marginHorizontal: 5,
    alignItems: "center",
  },

  modalButtonText: { color: "#fff", fontWeight: "600", fontSize: 15 },

  // ⭐ SUCCESS MODAL STYLE (copied from CategoriesScreen)
  successModalBox: {
    width: "85%",
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 22,
    alignItems: "center",
  },
  successCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  successTitle: {
    fontSize: 20,
    fontWeight: "700",
    marginBottom: 4,
  },
  successMessage: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 16,
    paddingHorizontal: 10,
  },
  okButtonWrapper: {
    width: "60%",
    borderRadius: 8,
    overflow: "hidden",
  },
  okButton: {
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
