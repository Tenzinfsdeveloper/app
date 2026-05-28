import React, { useState, useEffect, useCallback } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  Alert,
  Modal,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import Icon from "react-native-vector-icons/FontAwesome";
import CustomFooter from "../components/CustomFooter";
import { BASE_URL } from "../config/api";

/* ✅ Backend API base URL */
// const BASE_URL = "http://192.168.1.202:8000";

/* ✅ Memoized GradientInput */
const GradientInput = React.memo(
  ({ value, onChangeText, placeholder, keyboardType }) => (
    <LinearGradient
      colors={["#FFA726", "#FFD54F"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.gradientBorder}
    >
      <View style={styles.inputWrapper}>
        <TextInput
          style={styles.input}
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor="#999"
          keyboardType={keyboardType || "default"}
          autoCapitalize="none"
          autoCorrect={false}
        />
      </View>
    </LinearGradient>
  )
);

export default function CategoriesScreen({ navigation }) {
  const [categoryName, setCategoryName] = useState("");
  const [categoryBudget, setCategoryBudget] = useState("");
  const [selectedIcon, setSelectedIcon] = useState("tag");

  const [expanded, setExpanded] = useState(false);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);

  /* ---------- Edit / Delete Modals ---------- */
  const [modalVisible, setModalVisible] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  const [tempBudget, setTempBudget] = useState("");

  const [deleteModalVisible, setDeleteModalVisible] = useState(false);
  const [categoryToDelete, setCategoryToDelete] = useState(null);
  const [deleting, setDeleting] = useState(false);

  /* ---------- NEW SUCCESS MODAL ---------- */
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [showAllCategories, setShowAllCategories] = useState(false);

  const icons = [
    "cutlery",
    "car",
    "film",
    "shopping-cart",
    "bolt",
    "heart",
    "gamepad",
    "book",
    "coffee",
    "plane",
    "gift",
    "home",
    "music",
    "bicycle",
    "leaf",
    "paw",
    "beer",
    "medkit",
    "trophy",
    "globe",
    "camera",
    "credit-card",
    "cloud",
    "bed",
    "bell",
    "calendar",
    "shopping-bag",
    "building",
    "briefcase",
    "phone",
    "tv",
    "umbrella",
    "lightbulb-o",
    "user",
    "child",
    "sun-o",
    "moon-o",
    "snowflake-o",
    "map",
    "key",
    "lock",
  ];

  const visibleIcons = expanded ? icons : icons.slice(0, 12);

  /* Stable input handlers */
  const handleNameChange = useCallback((text) => setCategoryName(text), []);
  const handleBudgetChange = useCallback((text) => setCategoryBudget(text), []);
  const handleTempBudgetChange = useCallback((text) => setTempBudget(text), []);

  /* Fetch categories on load */
  useEffect(() => {
    fetchCategories();
  }, []);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("access_token");

      const response = await fetch(`${BASE_URL}/categories/`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      const data = await response.json();
      setCategories(data);
    } catch (error) {
      Alert.alert("Error", "Failed to fetch categories from server.");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------------------------------
     ADD CATEGORY  (POST)
  -----------------------------------------------------------*/
  const handleAddCategory = async () => {
    if (!categoryName.trim()) {
      Alert.alert("Missing Name", "Please enter a category name.");
      return;
    }

    if (!categoryBudget || isNaN(categoryBudget)) {
      Alert.alert("Invalid Budget", "Please enter a valid number for budget.");
      return;
    }

    // 🔍 UNIQUE NAME VALIDATION
    const exists = categories.some(
      (cat) =>
        cat.name.trim().toLowerCase() === categoryName.trim().toLowerCase()
    );

    if (exists) {
      Alert.alert(
        "Duplicate Category",
        "This category name already exists. Please choose a unique name."
      );
      return;
    }

    try {
      setLoading(true);

      const token = await AsyncStorage.getItem("access_token");
      const response = await fetch(`${BASE_URL}/categories/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          name: categoryName.trim(),
          icon: selectedIcon,
          budget: parseFloat(categoryBudget),
        }),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Error", data.detail || "Failed to add category.");
        return;
      }

      setCategories((prev) => [...prev, data]);
      setCategoryName("");
      setCategoryBudget("");
      setSelectedIcon("tag");

      // 🎉 SUCCESS MODAL
      setSuccessMessage("Category created successfully!");
      setSuccessModalVisible(true);
    } catch (error) {
      Alert.alert("Network Error", "Unable to connect to server.");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------------------------------
     EDIT CATEGORY BUDGET (OPEN MODAL)
  -----------------------------------------------------------*/
  const handleEditBudget = (category) => {
    setEditingCategory(category);
    setTempBudget(category.budget.toString());
    setModalVisible(true);
  };

  /* ---------------------------------------------------------
     SAVE UPDATED BUDGET (PUT)
  -----------------------------------------------------------*/
  const saveBudget = async () => {
    const newBudget = parseFloat(tempBudget);

    if (isNaN(newBudget)) {
      Alert.alert("Invalid Input", "Please enter a valid number.");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("access_token");

      const response = await fetch(
        `${BASE_URL}/categories/${editingCategory.id}`,
        {
          method: "PUT",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({ budget: newBudget }),
        }
      );

      if (!response.ok) {
        Alert.alert("Error", "Failed to update budget.");
        return;
      }

      const updated = await response.json();

      setCategories((prev) =>
        prev.map((c) => (c.id === updated.id ? updated : c))
      );

      setModalVisible(false);

      /* 🎉 SUCCESS MODAL */
      setSuccessMessage("Budget updated successfully!");
      setSuccessModalVisible(true);
    } catch (error) {
      Alert.alert("Network Error", "Unable to connect to server.");
    } finally {
      setEditingCategory(null);
      setTempBudget("");
    }
  };

  /* ---------------------------------------------------------
     DELETE CATEGORY (OPEN MODAL)
  -----------------------------------------------------------*/
  const handleDeleteCategory = (id, name) => {
    setCategoryToDelete({ id, name });
    setDeleteModalVisible(true);
  };

  /* ---------------------------------------------------------
     CONFIRM DELETE CATEGORY (DELETE)
  -----------------------------------------------------------*/
  const confirmDelete = async () => {
    if (!categoryToDelete) return;

    try {
      setDeleting(true);
      const token = await AsyncStorage.getItem("access_token");

      await fetch(`${BASE_URL}/categories/${categoryToDelete.id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      setCategories((prev) => prev.filter((c) => c.id !== categoryToDelete.id));

      setDeleteModalVisible(false);

      /* 🎉 SUCCESS MODAL */
      setSuccessMessage("Category deleted successfully!");
      setSuccessModalVisible(true);
    } catch (error) {
      Alert.alert("Error", "Failed to delete category.");
    } finally {
      setDeleting(false);
      setCategoryToDelete(null);
    }
  };

  /* ---------------------------------------------------------
     🎉 SUCCESS MODAL COMPONENT
  -----------------------------------------------------------*/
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

  /* ---------------------------------------------------------
     MAIN UI RETURN
  -----------------------------------------------------------*/
  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{
          paddingHorizontal: 24,
          paddingBottom: 100,
        }}
      >
        {/* Header */}
        <View style={styles.header}>
          <MaskedView
            maskElement={<Text style={styles.title}>Manage Categories</Text>}
          >
            <LinearGradient colors={["#FFA726", "#FFD54F"]}>
              <Text style={[styles.title, { opacity: 0 }]}>
                Manage Categories
              </Text>
            </LinearGradient>
          </MaskedView>
          <Text style={styles.subtitle}>
            Create and manage your spending types
          </Text>
        </View>

        {/* Loader */}
        {loading && (
          <ActivityIndicator
            size="large"
            color="#FFA726"
            style={{ marginVertical: 10 }}
          />
        )}

        {/* Existing Categories */}
        <Text style={styles.label}>Your Categories</Text>

        {categories.length === 0 ? (
          <Text
            style={{ color: "#999", textAlign: "center", marginBottom: 10 }}
          >
            No categories yet.
          </Text>
        ) : (
          <View style={styles.categoryList}>
            {(showAllCategories ? categories : categories.slice(0, 6)).map(
              (cat) => (
                <LinearGradient
                  key={`cat-${cat.id}`}
                  colors={["#FFA726", "#FFD54F"]}
                  style={styles.categoryCardBorder}
                >
                  <View style={styles.categoryCard}>
                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <Icon
                        name={cat.icon}
                        size={18}
                        color="#FFA726"
                        style={{ marginRight: 10 }}
                      />
                      <Text style={styles.categoryName}>
                        {cat.name} (
                        {cat.budget > 0
                          ? `Nu. ${cat.budget.toLocaleString("en-IN")}`
                          : "No limit"}
                        )
                      </Text>
                    </View>

                    <View
                      style={{ flexDirection: "row", alignItems: "center" }}
                    >
                      <TouchableOpacity
                        onPress={() => handleEditBudget(cat)}
                        style={{ marginRight: 10 }}
                      >
                        <Icon name="plus-circle" size={18} color="#4CAF50" />
                      </TouchableOpacity>

                      <TouchableOpacity
                        onPress={() => handleDeleteCategory(cat.id, cat.name)}
                      >
                        <Icon name="trash" size={18} color="#FF5252" />
                      </TouchableOpacity>
                    </View>
                  </View>
                </LinearGradient>
              )
            )}
            {categories.length > 6 && (
              <TouchableOpacity
                onPress={() => setShowAllCategories(!showAllCategories)}
                style={{ alignItems: "center", marginVertical: 8 }}
              >
                <Text
                  style={{ color: "#FFA726", fontWeight: "600", fontSize: 15 }}
                >
                  {showAllCategories ? "Show Less" : "Show More"}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* ---------- ADD NEW CATEGORY ---------- */}
        <View style={{ marginTop: 20 }}>
          <Text style={styles.label}>Add New Category</Text>

          <GradientInput
            value={categoryName}
            onChangeText={handleNameChange}
            placeholder="e.g. Travel, Health, Education"
          />

          <GradientInput
            value={categoryBudget}
            onChangeText={handleBudgetChange}
            placeholder="Budget limit e.g. 500"
            keyboardType="numeric"
          />
          {/* Select Icon */}
          <Text style={styles.label}>Select an Icon *</Text>

          <View style={styles.iconGrid}>
            {visibleIcons.map((icon, index) => {
              const isSelected = selectedIcon === icon;

              return (
                <TouchableOpacity
                  key={`icon-${icon}-${index}`}
                  style={styles.iconWrapper}
                  onPress={() => setSelectedIcon(icon)}
                >
                  {isSelected ? (
                    <LinearGradient
                      colors={["#FFA726", "#FFD54F"]}
                      style={styles.selectedIconGradient}
                    >
                      <Icon name={icon} size={18} color="#fff" />
                    </LinearGradient>
                  ) : (
                    <View style={styles.unselectedIcon}>
                      <Icon name={icon} size={18} color="#FFA726" />
                    </View>
                  )}
                </TouchableOpacity>
              );
            })}

            {/* Expand button */}
            <TouchableOpacity
              style={styles.iconWrapper}
              onPress={() => setExpanded(!expanded)}
            >
              <View style={styles.expandButton}>
                {expanded ? (
                  <Icon name="angle-up" size={20} color="#FFA726" />
                ) : (
                  <Text style={styles.expandText}>...</Text>
                )}
              </View>
            </TouchableOpacity>
          </View>

          {/* Add Button */}
          <TouchableOpacity
            style={styles.addButtonWrapper}
            onPress={handleAddCategory}
          >
            <LinearGradient
              colors={["#FFA726", "#FFD54F"]}
              style={styles.addButton}
            >
              <Text style={styles.addButtonText}>Add Category</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>

      {/* FOOTER */}
      <CustomFooter navigation={navigation} activeTab="Categories" />

      {/* -------------------------------------------------- */}
      {/* EDIT BUDGET MODAL */}
      {/* -------------------------------------------------- */}
      <Modal visible={modalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              Edit Budget for "{editingCategory?.name}"
            </Text>

            <GradientInput
              value={tempBudget}
              onChangeText={handleTempBudgetChange}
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
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  onPress={saveBudget}
                >
                  <Text style={styles.modalButtonText}>Save</Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        </View>
      </Modal>

      {/* -------------------------------------------------- */}
      {/* DELETE CONFIRMATION MODAL */}
      {/* -------------------------------------------------- */}
      <Modal visible={deleteModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.modalContainer}>
            <Text style={styles.modalTitle}>
              Delete "{categoryToDelete?.name}"?
            </Text>

            <Text
              style={{ textAlign: "center", color: "#666", marginBottom: 15 }}
            >
              This action cannot be undone.
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#FF8A80" }]}
                onPress={() => setDeleteModalVisible(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>

              <LinearGradient
                colors={["#FFA726", "#FFD54F"]}
                style={styles.modalButton}
              >
                <TouchableOpacity
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  onPress={confirmDelete}
                >
                  <Text style={styles.modalButtonText}>
                    {deleting ? "Deleting..." : "Delete"}
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        </View>
      </Modal>

      {/* -------------------------------------------------- */}
      {/* 🎉 GLOBAL SUCCESS MODAL */}
      {/* -------------------------------------------------- */}
      <SuccessModal
        visible={successModalVisible}
        message={successMessage}
        onClose={() => setSuccessModalVisible(false)}
      />
    </View>
  );
}

/* ---------------------------------------------------------
   STYLES (FINAL)
-----------------------------------------------------------*/
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { alignItems: "center", marginBottom: 20 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a", marginTop: 20 },
  subtitle: { fontSize: 16, color: "#666", marginTop: 8, textAlign: "center" },

  label: { fontSize: 14, fontWeight: "600", color: "#1a1a1a", marginBottom: 8 },

  /* INPUTS */
  gradientBorder: { borderRadius: 8, padding: 1, marginBottom: 20 },
  inputWrapper: {
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: "#1a1a1a" },

  /* CATEGORY LIST */
  categoryList: { marginTop: 4 },
  categoryCardBorder: { borderRadius: 10, padding: 1, marginBottom: 10 },
  categoryCard: {
    backgroundColor: "#fff",
    borderRadius: 9,
    paddingVertical: 12,
    paddingHorizontal: 14,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  categoryName: { fontSize: 15, fontWeight: "500", color: "#1a1a1a" },

  /* ICON GRID */
  iconGrid: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: 20,
  },
  iconWrapper: {
    width: "15%",
    aspectRatio: 1,
    marginVertical: 4,
    alignItems: "center",
    justifyContent: "center",
  },
  unselectedIcon: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: "#FFA726",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#f5f5f5",
  },
  selectedIconGradient: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
    alignItems: "center",
    justifyContent: "center",
  },
  expandButton: {
    width: "100%",
    height: "100%",
    borderRadius: 50,
    borderWidth: 1.5,
    borderColor: "#FFA726",
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "#fff",
  },
  expandText: { color: "#FFA726", fontSize: 20, fontWeight: "bold" },

  /* ADD BUTTON */
  addButtonWrapper: {
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 5,
    elevation: 3,
  },
  addButton: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  /* MODALS */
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
    textAlign: "center",
    marginBottom: 12,
  },
  modalButtons: { flexDirection: "row", marginTop: 10 },
  modalButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  modalButtonText: { color: "#fff", fontWeight: "600", fontSize: 15 },

  /* SUCCESS MODAL */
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
