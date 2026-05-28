import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  Modal,
  ActivityIndicator,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Icon from "react-native-vector-icons/FontAwesome";
import MaskedView from "@react-native-masked-view/masked-view";
import { BASE_URL } from "../config/api";

// const BASE_URL = "http://192.168.1.202:8000";

const GradientInput = ({
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  autoCapitalize,
  keyboardType,
  children,
}) => (
  <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.gradientBorder}>
    <View style={styles.inputWrapper}>
      <TextInput
        style={styles.input}
        value={value}
        onChangeText={onChangeText}
        placeholder={placeholder}
        placeholderTextColor="#999"
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize || "none"}
        keyboardType={keyboardType || "default"}
      />
      {children}
    </View>
  </LinearGradient>
);

export default function SignupScreen({ navigation }) {
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  // Custom modals
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  // Utility for errors
  const showError = (message) => {
    setErrorMessage(message);
    setErrorModalVisible(true);
  };

  const handleSignup = async () => {
    if (!fullName || !phone || !email || !password || !confirmPassword) {
      showError("Please fill in all fields.");
      return;
    }

    if (password !== confirmPassword) {
      showError("Passwords do not match.");
      return;
    }

    if (!/^\d{8,15}$/.test(phone)) {
      showError("Invalid phone number (8–15 digits).");
      return;
    }
    try {
      setLoading(true);

      const res = await fetch(`${BASE_URL}/auth/signup`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: fullName,
          email,
          phone,
          password,
        }),
      });

      const text = await res.text();
      console.log("SIGNUP RAW RESPONSE:", text);

      let data;
      try {
        data = JSON.parse(text);
      } catch (e) {
        showError(text || "Signup failed (non-JSON response)");
        return;
      }

      if (!res.ok) {
        showError(data.detail || "Registration failed.");
        return;
      }

      setSuccessModalVisible(true);

      setTimeout(() => {
        setSuccessModalVisible(false);
        navigation.navigate("Login");
      }, 1500);
    } catch (err) {
      console.log("SIGNUP ERROR:", err);
      showError(err.message || "Request failed");
    } finally {
      setLoading(false);
    }
  };

  // SUCCESS MODAL
  const SuccessModal = ({ visible }) => (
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
          <Text style={styles.modalMessage}>Account created successfully!</Text>
        </View>
      </View>
    </Modal>
  );

  // ERROR MODAL
  const ErrorModal = ({ visible, onClose, message }) => (
    <Modal visible={visible} transparent animationType="fade">
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          <LinearGradient
            colors={["#FF5A5A", "#FF7B7B"]}
            style={styles.errorCircle}
          >
            <Icon name="times" size={32} color="#fff" />
          </LinearGradient>
          <Text style={styles.modalTitle}>Error</Text>
          <Text style={styles.modalMessage}>{message}</Text>

          <TouchableOpacity style={styles.okButtonWrapper} onPress={onClose}>
            <LinearGradient
              colors={["#FF5A5A", "#FF7B7B"]}
              style={styles.okButton}
            >
              <Text style={styles.modalButtonText}>OK</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={{ paddingHorizontal: 24, paddingBottom: 40 }}
        >
          {/* Header */}
          <View style={styles.header}>
            <MaskedView
              maskElement={<Text style={styles.title}>Create Account</Text>}
            >
              <LinearGradient colors={["#FFA726", "#FFD54F"]}>
                <Text style={[styles.title, { opacity: 0 }]}>
                  Create Account
                </Text>
              </LinearGradient>
            </MaskedView>
          </View>

          {/* Form */}
          <View style={styles.form}>
            <Text style={styles.label}>Full Name</Text>
            <GradientInput
              value={fullName}
              onChangeText={setFullName}
              placeholder="Enter full name"
            />

            <Text style={styles.label}>Phone Number</Text>
            <GradientInput
              value={phone}
              onChangeText={setPhone}
              placeholder="Phone number"
              keyboardType="numeric"
            />

            <Text style={styles.label}>Email</Text>
            <GradientInput
              value={email}
              onChangeText={setEmail}
              placeholder="Email"
              keyboardType="email-address"
            />

            <Text style={styles.label}>Password</Text>
            <GradientInput
              value={password}
              onChangeText={setPassword}
              placeholder="Password"
              secureTextEntry={!showPassword}
            >
              <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
                <Icon
                  name={showPassword ? "eye-slash" : "eye"}
                  size={18}
                  color="#666"
                />
              </TouchableOpacity>
            </GradientInput>

            <Text style={styles.label}>Confirm Password</Text>
            <GradientInput
              value={confirmPassword}
              onChangeText={setConfirmPassword}
              placeholder="Confirm password"
              secureTextEntry={!showConfirmPassword}
            >
              <TouchableOpacity
                onPress={() => setShowConfirmPassword(!showConfirmPassword)}
              >
                <Icon
                  name={showConfirmPassword ? "eye-slash" : "eye"}
                  size={18}
                  color="#666"
                />
              </TouchableOpacity>
            </GradientInput>

            {/* Create Button */}
            <TouchableOpacity
              style={styles.createButtonWrapper}
              onPress={handleSignup}
              disabled={loading}
            >
              <LinearGradient
                colors={["#FFA726", "#FFD54F"]}
                style={styles.createButton}
              >
                {loading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <Text style={styles.createButtonText}>Create Account</Text>
                )}
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Modals */}
      <SuccessModal visible={successModalVisible} />
      <ErrorModal
        visible={errorModalVisible}
        message={errorMessage}
        onClose={() => setErrorModalVisible(false)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  keyboardView: { flex: 1 },
  header: { alignItems: "center", marginBottom: 16 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a" },
  form: { width: "100%" },

  label: { fontSize: 14, fontWeight: "600", marginBottom: 8 },

  gradientBorder: { borderRadius: 8, padding: 1, marginBottom: 20 },
  inputWrapper: {
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    flexDirection: "row",
    alignItems: "center",
    paddingHorizontal: 16,
  },
  input: { flex: 1, paddingVertical: 14, fontSize: 15 },

  createButtonWrapper: {
    marginTop: 10,
    borderRadius: 8,
    overflow: "hidden",
    marginBottom: 20,
  },
  createButton: {
    paddingVertical: 16,
    alignItems: "center",
  },
  createButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  /* MODALS */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },

  modalContainer: {
    width: "75%",
    backgroundColor: "#fff",
    borderRadius: 18,
    paddingVertical: 28,
    paddingHorizontal: 20,
    alignItems: "center",
  },

  successCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  errorCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 6,
  },

  modalMessage: {
    fontSize: 15,
    textAlign: "center",
    color: "#555",
    marginBottom: 14,
  },

  okButtonWrapper: {
    marginTop: 10,
    borderRadius: 8,
    overflow: "hidden",
    width: "50%",
  },

  okButton: {
    paddingVertical: 12,
    alignItems: "center",
  },

  modalButtonText: { color: "#fff", fontWeight: "600", fontSize: 16 },
});
