import React, { useState, useCallback, memo } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Modal,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import { KeyboardAwareScrollView } from "react-native-keyboard-aware-scroll-view";
import Icon from "react-native-vector-icons/FontAwesome";
import MaskedView from "@react-native-masked-view/masked-view";
import { BASE_URL } from "../config/api";

// const BASE_URL = "http://192.168.1.202:8000";

export default function ForgotPasswordScreen({ navigation }) {
  const [email, setEmail] = useState("");

  /* 🔥 MODAL STATES */
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [successModalVisible, setSuccessModalVisible] = useState(false);
  const [message, setMessage] = useState("");

  const showError = (msg) => {
    setMessage(msg);
    setErrorModalVisible(true);
  };

  const showSuccess = (msg) => {
    setMessage(msg);
    setSuccessModalVisible(true);

    setTimeout(() => {
      setSuccessModalVisible(false);
      navigation.navigate("Login");
    }, 1500);
  };

  /* ---------------- SEND RESET LINK ---------------- */
  const handleResetPassword = useCallback(async () => {
    const trimmedEmail = email.trim();

    if (!trimmedEmail) {
      showError("Please enter your email address.");
      return;
    }

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (!emailRegex.test(trimmedEmail)) {
      showError("Please enter a valid email address.");
      return;
    }

    if (trimmedEmail.length < 6 || trimmedEmail.length > 50) {
      showError("Email length must be between 6 and 50 characters.");
      return;
    }

    try {
      const response = await fetch(`${BASE_URL}/auth/forgot-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: trimmedEmail }),
      });

      const data = await response.json();

      if (!response.ok) {
        showError(data.detail || "Something went wrong.");
        return;
      }

      showSuccess("Reset link sent to your email.");
    } catch (error) {
      showError("Unable to send reset email. Check your network.");
    }
  }, [email]);

  /* ---------------- HEADER ---------------- */
  const Header = memo(() => (
    <View style={styles.headerBox}>
      <MaskedView
        maskElement={<Text style={styles.title}>Forgot Password</Text>}
      >
        <LinearGradient
          colors={["#FFA726", "#FFD54F"]}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 0 }}
        >
          <Text style={[styles.title, { opacity: 0 }]}>Forgot Password</Text>
        </LinearGradient>
      </MaskedView>

      <Text style={styles.subtitle}>
        Enter your registered email address to receive a reset link.
      </Text>
    </View>
  ));

  /* ---------------- UI ---------------- */
  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAwareScrollView
        enableOnAndroid
        keyboardShouldPersistTaps="always"
        extraScrollHeight={70}
        contentContainerStyle={styles.scrollContent}
      >
        <Header />

        <Text style={styles.label}>Email</Text>

        <LinearGradient
          colors={["#FFA726", "#FFD54F"]}
          style={styles.gradientBorder}
        >
          <View style={styles.inputWrapper}>
            <TextInput
              style={styles.input}
              value={email}
              onChangeText={setEmail}
              placeholder="Enter your email"
              placeholderTextColor="#999"
              keyboardType="email-address"
              autoCapitalize="none"
            />
          </View>
        </LinearGradient>

        {/* Submit Button */}
        <TouchableOpacity
          style={styles.buttonWrapper}
          onPress={handleResetPassword}
        >
          <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.button}>
            <Text style={styles.buttonText}>Send Reset Link</Text>
          </LinearGradient>
        </TouchableOpacity>

        {/* Back to Login */}
        <View style={styles.loginRow}>
          <Text style={styles.loginText}>Remember your password? </Text>
          <TouchableOpacity onPress={() => navigation.navigate("Login")}>
            <Text style={styles.loginLink}>Login</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAwareScrollView>

      {/* ---------------- SUCCESS MODAL ---------------- */}
      <Modal visible={successModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.successModal}>
            <LinearGradient
              colors={["#FFA726", "#FFD54F"]}
              style={styles.successIcon}
            >
              <Icon name="check" size={30} color="#fff" />
            </LinearGradient>

            <Text style={styles.modalTitle}>Success</Text>
            <Text style={styles.modalMessage}>{message}</Text>
          </View>
        </View>
      </Modal>

      {/* ---------------- ERROR MODAL ---------------- */}
      <Modal visible={errorModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.errorModal}>
            <LinearGradient
              colors={["#FF6B6B", "#FF8E8E"]}
              style={styles.errorIcon}
            >
              <Icon name="times" size={30} color="#fff" />
            </LinearGradient>

            <Text style={styles.modalTitle}>Error</Text>
            <Text style={styles.modalMessage}>{message}</Text>

            <TouchableOpacity
              style={styles.okButtonWrapper}
              onPress={() => setErrorModalVisible(false)}
            >
              <LinearGradient
                colors={["#FF6B6B", "#FF8E8E"]}
                style={styles.okButton}
              >
                <Text style={styles.okButtonText}>OK</Text>
              </LinearGradient>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ---------------- STYLES ---------------- */
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingBottom: 30,
  },

  headerBox: { alignItems: "center", marginTop: 20, marginBottom: 10 },

  title: {
    fontSize: 28,
    fontWeight: "bold",
    color: "#000",
    textAlign: "center",
  },

  subtitle: {
    fontSize: 14,
    textAlign: "center",
    color: "#666",
    marginTop: 8,
    marginBottom: 20,
    paddingHorizontal: 20,
  },

  label: { fontSize: 14, fontWeight: "600", marginBottom: 8, color: "#1a1a1a" },

  gradientBorder: {
    borderRadius: 8,
    padding: 1,
    marginBottom: 20,
  },

  inputWrapper: {
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    paddingHorizontal: 16,
  },

  input: { paddingVertical: 14, fontSize: 15, color: "#1a1a1a" },

  buttonWrapper: {
    borderRadius: 8,
    overflow: "hidden",
    marginTop: 5,
    marginBottom: 25,
  },

  button: { paddingVertical: 16, alignItems: "center" },

  buttonText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  loginRow: { flexDirection: "row", justifyContent: "center" },
  loginText: { color: "#666", fontSize: 14 },
  loginLink: { color: "#FFC107", fontWeight: "600", fontSize: 14 },

  /* MODALS */
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.45)",
    justifyContent: "center",
    alignItems: "center",
  },

  successModal: {
    width: "70%",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
  },

  successIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  errorModal: {
    width: "70%",
    backgroundColor: "#fff",
    borderRadius: 18,
    padding: 20,
    alignItems: "center",
  },

  errorIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 10,
  },

  modalTitle: { fontSize: 20, fontWeight: "bold", marginBottom: 6 },

  modalMessage: { fontSize: 15, color: "#555", textAlign: "center" },

  okButtonWrapper: {
    width: "50%",
    borderRadius: 10,
    overflow: "hidden",
    marginTop: 12,
  },

  okButton: { paddingVertical: 12, alignItems: "center" },

  okButtonText: { color: "#fff", fontWeight: "bold", fontSize: 16 },
});
