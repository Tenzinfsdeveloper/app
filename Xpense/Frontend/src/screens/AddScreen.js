import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  Image,
  ScrollView,
  Modal,
  Alert,
  ActivityIndicator,
} from "react-native";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as ImagePicker from "expo-image-picker";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import Icon from "react-native-vector-icons/FontAwesome";
import CustomFooter from "../components/CustomFooter";
import { BASE_URL } from "../config/api";

/* ---------------------------------------------------------
   ☁️ CLOUDINARY UPLOAD FUNCTION
-----------------------------------------------------------*/
const uploadToCloudinary = async (uri) => {
  const data = new FormData();

  data.append("file", {
    uri,
    type: "image/jpeg",
    name: "receipt.jpg",
  });

  data.append("upload_preset", "Expenses"); // Unsigned preset
  data.append("cloud_name", "doim5kelx"); // Your cloud name
  data.append("folder", "expenses/receipts/"); // Folder you selected

  try {
    const res = await fetch(
      "https://api.cloudinary.com/v1_1/doim5kelx/image/upload",
      {
        method: "POST",
        body: data,
      }
    );

    const cloudData = await res.json();

    if (cloudData.secure_url) {
      return cloudData.secure_url;
    } else {
      return null;
    }
  } catch (err) {
    return null;
  }
};

/* ---------------------------------------------------------
   💰 Reusable Gradient Input Component
-----------------------------------------------------------*/
const GradientInput = ({ value, onChangeText, placeholder, keyboardType }) => (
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
      />
    </View>
  </LinearGradient>
);

export default function AddScreen({ navigation }) {
  const [amount, setAmount] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const [pickerVisible, setPickerVisible] = useState(false);
  const [showAllExpenses, setShowAllExpenses] = useState(false);
  const [loading, setLoading] = useState(false);

  const [categories, setCategories] = useState([]);
  const [expenses, setExpenses] = useState([]);
  const [filterCategory, setFilterCategory] = useState("All");

  // Modals
  const [confirmModalVisible, setConfirmModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [expenseToDelete, setExpenseToDelete] = useState(null);

  /* ---------------------------------------------------------
     🧠 Fetch categories & expenses on load
  -----------------------------------------------------------*/
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const token = await AsyncStorage.getItem("access_token");

        // ----------------------
        // FETCH CATEGORIES SAFE
        // ----------------------
        const catRes = await fetch(`${BASE_URL}/categories/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const catRaw = await catRes.text();
        let catData;
        try {
          catData = JSON.parse(catRaw);
        } catch {
          Alert.alert("Error", catRaw);
          return;
        }

        // ----------------------
        // FETCH EXPENSES SAFE
        // ----------------------
        const expRes = await fetch(`${BASE_URL}/expenses/`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        const expRaw = await expRes.text();
        let expData;
        try {
          expData = JSON.parse(expRaw);
        } catch {
          Alert.alert("Error", expRaw);
          return;
        }

        setCategories(catData);
        setExpenses(expData);
      } catch (error) {
        Alert.alert("Error", "Failed to load data from server.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  /* ---------------------------------------------------------
     🧾 Pick Image (Expo Image Picker)
  -----------------------------------------------------------*/
  const pickImage = async () => {
    let result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setReceipt(result.assets[0].uri);
    }
  };

  /* ---------------------------------------------------------
     💰 Add Expense (Cloudinary Upload + Backend Save)
  -----------------------------------------------------------*/
  const handleAddExpense = async () => {
    if (!amount) {
      Alert.alert("Missing Amount", "Please enter an amount.");
      return;
    }
    if (!category) {
      Alert.alert("Missing Category", "Please select a category.");
      return;
    }

    try {
      setLoading(true);
      const token = await AsyncStorage.getItem("access_token");

      // Upload image to Cloudinary first
      let receiptUrl = null;
      if (receipt) {
        receiptUrl = await uploadToCloudinary(receipt);
      }

      const formData = {
        amount: parseFloat(amount),
        description: description || "No description",
        category_id: category.id,
        receipt_url: receiptUrl,
      };

      const response = await fetch(`${BASE_URL}/expenses/`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });

      const data = await response.json();

      if (!response.ok) {
        Alert.alert("Error", data.detail || "Failed to add expense.");
        return;
      }

      setExpenses([data, ...expenses]);
      setAmount("");
      setDescription("");
      setCategory(null);
      setReceipt(null);

      setSuccessModalVisible(true);
    } catch (error) {
      Alert.alert("Error", "Unable to connect to the server.");
    } finally {
      setLoading(false);
    }
  };

  /* ---------------------------------------------------------
     🗑️ Confirm Delete Trigger
  -----------------------------------------------------------*/
  const triggerDeleteExpense = (id) => {
    setExpenseToDelete(id);
    setConfirmModalVisible(true);
  };

  /* ---------------------------------------------------------
     🗑️ Perform Deletion
  -----------------------------------------------------------*/
  const confirmDeleteExpense = async () => {
    try {
      const token = await AsyncStorage.getItem("access_token");
      const response = await fetch(`${BASE_URL}/expenses/${expenseToDelete}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });

      if (!response.ok) {
        Alert.alert("Error", "Failed to delete expense.");
        return;
      }

      setExpenses(expenses.filter((e) => e.id !== expenseToDelete));
    } catch (error) {
      Alert.alert("Error", "Unable to delete expense.");
    } finally {
      setConfirmModalVisible(false);
      setExpenseToDelete(null);
    }
  };

  /* ---------------------------------------------------------
     🎯 Filter + Total
  -----------------------------------------------------------*/
  const filteredExpenses =
    filterCategory === "All"
      ? expenses
      : expenses.filter((e) => e.category?.name === filterCategory);

  const displayedExpenses = showAllExpenses
    ? filteredExpenses
    : filteredExpenses.slice(0, 4);

  const totalAmount = filteredExpenses.reduce(
    (sum, e) => sum + parseFloat(e.amount || 0),
    0
  );

  /* ---------------------------------------------------------
     🧊 Confirmation Modal Component
  -----------------------------------------------------------*/
  const ConfirmationModal = ({
    visible,
    title,
    message,
    onCancel,
    onConfirm,
  }) => (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <Text style={styles.modalTitle}>{title}</Text>
          <Text style={styles.modalMessage}>{message}</Text>

          <View style={styles.modalButtons}>
            <TouchableOpacity
              style={[styles.modalButton, { backgroundColor: "#FF8A80" }]}
              onPress={onCancel}
            >
              <Text style={styles.modalButtonText}>Cancel</Text>
            </TouchableOpacity>

            <LinearGradient
              colors={["#FFA726", "#FFD54F"]}
              style={[styles.modalButton, { marginHorizontal: 0 }]}
            >
              <TouchableOpacity
                style={{
                  flex: 1,
                  justifyContent: "center",
                  alignItems: "center",
                }}
                onPress={onConfirm}
              >
                <Text style={styles.modalButtonText}>Delete</Text>
              </TouchableOpacity>
            </LinearGradient>
          </View>
        </View>
      </View>
    </Modal>
  );

  /* ---------------------------------------------------------
     🎉 Success Modal Component
  -----------------------------------------------------------*/
  const SuccessModal = ({ visible, onClose }) => (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <LinearGradient
            colors={["#FFA726", "#FFD54F"]}
            style={styles.successCircle}
          >
            <Icon name="check" size={32} color="#fff" />
          </LinearGradient>

          <Text style={styles.modalTitle}>Success</Text>
          <Text style={styles.modalMessage}>Expense added successfully!</Text>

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
     MAIN SCREEN UI
  -----------------------------------------------------------*/
  return (
    <View style={styles.container}>
      <ScrollView
        contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 100 }}
      >
        {/* Header */}
        <View style={styles.header}>
          <MaskedView maskElement={<Text style={styles.title}>Expenses</Text>}>
            <LinearGradient colors={["#FFA726", "#FFD54F"]}>
              <Text style={[styles.title, { opacity: 0 }]}>Expenses</Text>
            </LinearGradient>
          </MaskedView>
          <Text style={styles.subtitle}>Your expenses and filters</Text>
        </View>

        {/* Loader */}
        {loading && (
          <ActivityIndicator
            size="large"
            color="#FFA726"
            style={{ margin: 10 }}
          />
        )}

        {/* Filter */}
        <LinearGradient
          colors={["#FFA726", "#FFD54F"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
          style={styles.gradientFilterBorder}
        >
          <View style={styles.filterWrapper}>
            <ScrollView horizontal showsHorizontalScrollIndicator={false}>
              {["All", ...categories.map((c) => c.name)].map((cat) => (
                <TouchableOpacity
                  key={cat}
                  style={{
                    paddingHorizontal: 12,
                    paddingVertical: 6,
                    borderRadius: 20,
                    backgroundColor:
                      filterCategory === cat ? "#FFA726" : "#f0f0f0",
                    marginRight: 8,
                  }}
                  onPress={() => setFilterCategory(cat)}
                >
                  <Text
                    style={{ color: filterCategory === cat ? "#fff" : "#666" }}
                  >
                    {cat}
                  </Text>
                </TouchableOpacity>
              ))}
            </ScrollView>
          </View>
        </LinearGradient>

        {/* Total */}
        <Text style={{ fontSize: 16, fontWeight: "600", marginBottom: 8 }}>
          Total: Nu {totalAmount.toFixed(2)}
        </Text>

        {/* Expense List */}
        <ScrollView style={{ marginBottom: 10 }} nestedScrollEnabled>
          {displayedExpenses.length === 0 ? (
            <Text
              style={{ textAlign: "center", color: "#999", marginVertical: 20 }}
            >
              No expenses added yet
            </Text>
          ) : (
            displayedExpenses.map((item) => (
              <View key={item.id} style={styles.expenseItem}>
                <View
                  style={{
                    flexDirection: "row",
                    justifyContent: "space-between",
                  }}
                >
                  <View>
                    <Text style={{ fontWeight: "600" }}>
                      {item.description || "No description"}
                    </Text>

                    <View style={{ flexDirection: "row", marginTop: 4 }}>
                      <Icon
                        name={item.category?.icon || "tag"}
                        size={14}
                        color="#FFA726"
                      />
                      <Text style={{ marginLeft: 6, color: "#666" }}>
                        {item.category?.name || "No category"}
                      </Text>
                    </View>
                  </View>

                  <View style={{ flexDirection: "row", alignItems: "center" }}>
                    <Text style={{ fontWeight: "600", marginRight: 12 }}>
                      Nu {item.amount}
                    </Text>

                    <TouchableOpacity
                      onPress={() => triggerDeleteExpense(item.id)}
                    >
                      <Icon name="trash" size={20} color="#FF4C4C" />
                    </TouchableOpacity>
                  </View>
                </View>
              </View>
            ))
          )}
        </ScrollView>

        {/* Show More */}
        {filteredExpenses.length > 4 && (
          <TouchableOpacity
            onPress={() => setShowAllExpenses(!showAllExpenses)}
            style={{ alignSelf: "center", marginVertical: 8 }}
          >
            <Text style={{ color: "#FFA726", fontWeight: "600" }}>
              {showAllExpenses ? "Show Less" : "Show More"}
            </Text>
          </TouchableOpacity>
        )}

        {/* Add Expense Form */}
        <MaskedView
          maskElement={<Text style={styles.addHeader}>Add Expense</Text>}
        >
          <LinearGradient colors={["#FFA726", "#FFD54F"]}>
            <Text style={[styles.addHeader, { opacity: 0 }]}>Add Expense</Text>
          </LinearGradient>
        </MaskedView>

        {/* Receipt */}
        <Text style={styles.label}>Receipt (Optional)</Text>
        <LinearGradient
          colors={["#FFA726", "#FFD54F"]}
          style={styles.gradientReceiptBorder}
        >
          <TouchableOpacity style={styles.receiptBox} onPress={pickImage}>
            {receipt ? (
              <Image source={{ uri: receipt }} style={styles.receiptImage} />
            ) : (
              <View style={styles.receiptPlaceholder}>
                <Icon name="camera" size={32} color="#FFA726" />
                <Text style={styles.receiptText}>
                  Add Receipt / Payment Photo
                </Text>
              </View>
            )}
          </TouchableOpacity>
        </LinearGradient>

        {/* Amount */}
        <Text style={styles.label}>Amount *</Text>
        <GradientInput
          value={amount}
          onChangeText={setAmount}
          placeholder="Nu 0.00"
          keyboardType="numeric"
        />

        {/* Description */}
        <Text style={styles.label}>Description</Text>
        <GradientInput
          value={description}
          onChangeText={setDescription}
          placeholder="What did you spend on?"
        />

        {/* Category Picker */}
        <Text style={styles.label}>Category</Text>
        <TouchableOpacity
          onPress={() => setPickerVisible(true)}
          style={styles.gradientBorder}
        >
          <View style={styles.pickerTouchable}>
            <View style={{ flexDirection: "row", alignItems: "center" }}>
              <Icon name={category?.icon || "tag"} size={16} color="#FFA726" />
              <Text style={styles.pickerText}>
                {category ? category.name : "Select Category"}
              </Text>
            </View>
            <LinearGradient
              colors={["#FFA726", "#FFD54F"]}
              style={styles.caretBox}
            >
              <Icon name="caret-down" size={16} color="#fff" />
            </LinearGradient>
          </View>
        </TouchableOpacity>

        {/* Add Button */}
        <TouchableOpacity
          style={styles.addButtonWrapper}
          onPress={handleAddExpense}
        >
          <LinearGradient
            colors={["#FFA726", "#FFD54F"]}
            style={styles.addButton}
          >
            <Text style={styles.addButtonText}>Add Expense</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      {/* -------------------------------------------------- */}
      {/* CATEGORY PICKER MODAL — FULL GRADIENT BOX */}
      {/* -------------------------------------------------- */}

      <Modal
        visible={pickerVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setPickerVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <LinearGradient
            colors={["#FFA726", "#FFD54F"]}
            style={styles.categoryModalBox}
          >
            <ScrollView
              style={{ maxHeight: 350 }}
              contentContainerStyle={{ paddingVertical: 8 }}
            >
              {categories.map((item) => {
                const isSelected = item.name === category?.name;

                return (
                  <TouchableOpacity
                    key={item.id}
                    onPress={() => {
                      setCategory(item);
                      setPickerVisible(false);
                    }}
                    style={[
                      styles.categoryRow,
                      isSelected && styles.categoryRowSelected,
                    ]}
                  >
                    <Icon
                      name={item.icon || "tag"}
                      size={18}
                      color="#fff"
                      style={{ marginRight: 12 }}
                    />
                    <Text style={styles.categoryNameText}>{item.name}</Text>
                  </TouchableOpacity>
                );
              })}
            </ScrollView>

            {/* Close Button */}
            <TouchableOpacity
              onPress={() => setPickerVisible(false)}
              style={styles.closeBtn}
            >
              <Text style={styles.closeBtnText}>Close</Text>
            </TouchableOpacity>
          </LinearGradient>
        </View>
      </Modal>

      <ConfirmationModal
        visible={confirmModalVisible}
        title="Delete Expense"
        message="Are you sure you want to delete this expense?"
        onCancel={() => setConfirmModalVisible(false)}
        onConfirm={confirmDeleteExpense}
      />

      <SuccessModal
        visible={successModalVisible}
        onClose={() => setSuccessModalVisible(false)}
      />

      <CustomFooter navigation={navigation} activeTab="Add" />
    </View>
  );
}

/* ---------------------------------------------------------
   STYLES
-----------------------------------------------------------*/
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  header: { alignItems: "center", marginBottom: 20 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a", marginTop: 20 },
  subtitle: { fontSize: 16, color: "#666", marginTop: 8, textAlign: "center" },

  label: {
    fontSize: 14,
    fontWeight: "600",
    color: "#1a1a1a",
    marginBottom: 8,
    marginTop: 10,
  },

  gradientBorder: { borderRadius: 8, padding: 1, marginBottom: 20 },
  inputWrapper: {
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 15, color: "#1a1a1a" },

  gradientReceiptBorder: { borderRadius: 8, padding: 1, marginBottom: 20 },
  receiptBox: {
    height: 120,
    justifyContent: "center",
    alignItems: "center",
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
  },
  receiptImage: { width: "100%", height: "100%", borderRadius: 8 },
  receiptPlaceholder: { justifyContent: "center", alignItems: "center" },
  receiptText: { color: "#999", fontSize: 14 },

  pickerTouchable: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 8,
    backgroundColor: "#f5f5f5",
  },
  /* CATEGORY PICKER MODAL (UPDATED DESIGN) */

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.45)",
    paddingHorizontal: 20,
  },

  /* Full gradient rectangular modal box */
  categoryModalBox: {
    width: "85%",
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 14,
  },

  categoryRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderRadius: 10,
    marginBottom: 6,
  },

  /* Selected category → White border + soft highlight */
  categoryRowSelected: {
    borderWidth: 2,
    borderColor: "#fff",
    backgroundColor: "rgba(255,255,255,0.2)",
  },

  categoryNameText: {
    fontSize: 16,
    fontWeight: "600",
    color: "#fff",
  },

  closeBtn: {
    marginTop: 10,
    alignSelf: "center",
    paddingVertical: 8,
    paddingHorizontal: 20,
    borderRadius: 8,
    backgroundColor: "rgba(255,255,255,0.3)",
  },
  closeBtnText: {
    color: "#fff",
    fontWeight: "600",
  },

  pickerText: {
    marginLeft: 10,
    color: "#1a1a1a",
    fontSize: 15,
    fontWeight: "600",
  },

  caretBox: {
    padding: 4,
    borderRadius: 4,
  },

  gradientFilterBorder: {
    borderRadius: 10,
    padding: 1,
    marginBottom: 20,
    marginTop: 10,
  },
  filterWrapper: {
    backgroundColor: "#fff",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 8,
  },

  expenseItem: {
    backgroundColor: "#f5f5f5",
    padding: 12,
    borderRadius: 8,
    marginBottom: 10,
  },

  addHeader: {
    fontSize: 24,
    fontWeight: "bold",
    marginBottom: 12,
    textAlign: "center",
  },

  addButtonWrapper: {
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 10,
    elevation: 3,
    marginBottom: 20,
  },
  addButton: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  modalContainer: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: 20,
    alignItems: "center",
  },

  modalTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1a1a1a",
    marginBottom: 8,
  },
  modalMessage: {
    fontSize: 14,
    color: "#666",
    marginBottom: 16,
    textAlign: "center",
  },

  modalButtons: {
    flexDirection: "row",
    justifyContent: "space-between",
    width: "100%",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 8,
    alignItems: "center",
    marginHorizontal: 5,
  },
  modalButtonText: { color: "#fff", fontWeight: "600", fontSize: 15 },

  modalContent: {
    borderRadius: 8,
    paddingBottom: 10,
  },
  modalItemRow: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
  },
  modalItemText: { fontSize: 16, color: "#fff" },

  selectedItemGradient: { borderRadius: 8, padding: 2, marginVertical: 4 },
  selectedItemInner: {
    backgroundColor: "#f0f0f0",
    borderRadius: 6,
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    paddingHorizontal: 16,
  },

  successCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  okButtonWrapper: {
    width: "60%",
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 10,
  },
  okButton: {
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },
});
