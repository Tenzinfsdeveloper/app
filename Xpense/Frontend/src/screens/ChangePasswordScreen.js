import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Alert,
  KeyboardAvoidingView,
  Platform,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import Icon from "react-native-vector-icons/FontAwesome";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { BASE_URL } from "../config/api";

// const BASE_URL = "http://192.168.1.202:8000";

/* ----------------------------------------------------
   FIXED: Memoized Gradient Input Component
-----------------------------------------------------*/
const GradientInput = React.memo(
  ({ value, onChangeText, placeholder, secureTextEntry }) => {
    const [secureEntry, setSecureEntry] = useState(secureTextEntry);

    return (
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
            secureTextEntry={secureEntry}
            autoCapitalize="none"
            autoCorrect={false}
            autoComplete="off"
            blurOnSubmit={false}
          />

          <TouchableOpacity
            onPress={() => setSecureEntry(!secureEntry)}
            style={{ padding: 6 }}
          >
            <Icon
              name={secureEntry ? "eye" : "eye-slash"}
              size={18}
              color="#666"
            />
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }
);

/* ----------------------------------------------------
   SUCCESS MODAL COMPONENT  
-----------------------------------------------------*/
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
        <Text style={styles.modalMessage}>Password updated successfully!</Text>

        <TouchableOpacity style={styles.okButtonWrapper} onPress={onClose}>
          <LinearGradient
            colors={["#FFA726", "#FFD54F"]}
            style={styles.okButton}
          >
            <Text style={styles.okButtonText}>OK</Text>
          </LinearGradient>
        </TouchableOpacity>
      </View>
    </View>
  </Modal>
);

/* ----------------------------------------------------
   MAIN SCREEN
-----------------------------------------------------*/
export default function ChangePasswordScreen({ navigation }) {
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [successModalVisible, setSuccessModalVisible] = useState(false);

  const handleChangePassword = async () => {
    if (!currentPassword || !newPassword || !confirmPassword) {
      Alert.alert("Missing Fields", "Please fill in all fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Error", "New passwords do not match.");
      return;
    }

    try {
      const token = await AsyncStorage.getItem("access_token");

      const res = await fetch(`${BASE_URL}/auth/change-password`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          current_password: currentPassword,
          new_password: newPassword,
        }),
      });

      const data = await res.json();

      if (!res.ok) {
        Alert.alert("Error", data.detail || "Failed to update password");
        return;
      }

      setSuccessModalVisible(true);
    } catch (err) {
      Alert.alert("Error", "Network error occurred");
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={{ flex: 1 }}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 60 }}
          showsVerticalScrollIndicator={false}
        >
          {/* Header */}
          <View style={styles.header}>
            <MaskedView
              maskElement={<Text style={styles.title}>Change Password</Text>}
            >
              <LinearGradient colors={["#FFA726", "#FFD54F"]}>
                <Text style={[styles.title, { opacity: 0 }]}>
                  Change Password
                </Text>
              </LinearGradient>
            </MaskedView>
            <Text style={styles.subtitle}>
              Update your password securely below
            </Text>
          </View>

          {/* Fields */}
          <Text style={styles.label}>Current Password</Text>
          <GradientInput
            value={currentPassword}
            onChangeText={setCurrentPassword}
            placeholder="Enter current password"
            secureTextEntry={true}
          />

          <Text style={styles.label}>New Password</Text>
          <GradientInput
            value={newPassword}
            onChangeText={setNewPassword}
            placeholder="Enter new password"
            secureTextEntry={true}
          />

          <Text style={styles.label}>Confirm New Password</Text>
          <GradientInput
            value={confirmPassword}
            onChangeText={setConfirmPassword}
            placeholder="Confirm new password"
            secureTextEntry={true}
          />

          {/* Submit */}
          <TouchableOpacity
            style={styles.buttonWrapper}
            onPress={handleChangePassword}
          >
            <LinearGradient
              colors={["#FFA726", "#FFD54F"]}
              style={styles.button}
            >
              <Text style={styles.buttonText}>Update Password</Text>
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Success Modal */}
      <SuccessModal
        visible={successModalVisible}
        onClose={() => {
          setSuccessModalVisible(false);
          navigation.goBack();
        }}
      />
    </SafeAreaView>
  );
}

/* ----------------------------------------------------
   STYLES
-----------------------------------------------------*/
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },

  header: { alignItems: "center", marginBottom: 20 },
  title: { fontSize: 26, fontWeight: "bold", color: "#1a1a1a", marginTop: 20 },
  subtitle: { fontSize: 14, color: "#666", marginTop: 8, textAlign: "center" },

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

  input: {
    flex: 1,
    paddingVertical: 14,
    fontSize: 15,
    color: "#1a1a1a",
  },

  buttonWrapper: {
    borderRadius: 8,
    overflow: "hidden",
    elevation: 3,
    marginTop: 10,
    marginBottom: 40,
  },

  button: {
    paddingVertical: 16,
    alignItems: "center",
    justifyContent: "center",
  },

  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  modalOverlay: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0,0,0,0.5)",
    paddingHorizontal: 20,
  },

  modalContainer: {
    width: "100%",
    backgroundColor: "#fff",
    borderRadius: 12,
    paddingVertical: 25,
    paddingHorizontal: 20,
    alignItems: "center",
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "700",
    color: "#1a1a1a",
    marginTop: 10,
    marginBottom: 5,
  },

  modalMessage: {
    fontSize: 14,
    color: "#666",
    textAlign: "center",
    marginBottom: 20,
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
  },

  okButton: {
    paddingVertical: 12,
    alignItems: "center",
    justifyContent: "center",
  },

  okButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
});
