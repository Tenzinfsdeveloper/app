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
  ActivityIndicator,
  Modal,
  Dimensions,
} from "react-native";

import AsyncStorage from "@react-native-async-storage/async-storage";
import { SafeAreaView } from "react-native-safe-area-context";
import { LinearGradient } from "expo-linear-gradient";
import Icon from "react-native-vector-icons/FontAwesome";
import MaskedView from "@react-native-masked-view/masked-view";
import { BASE_URL } from "../config/api";

const { width: SCREEN_WIDTH } = Dimensions.get("window");
// const BASE_URL = "http://192.168.1.202:8000";

/* -------------------------------
   REUSABLE GRADIENT INPUT
--------------------------------*/
const GradientInput = ({
  value,
  onChangeText,
  placeholder,
  secureTextEntry,
  keyboardType,
  autoCapitalize,
  children,
}) => (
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
        secureTextEntry={secureTextEntry}
        autoCapitalize={autoCapitalize || "none"}
        keyboardType={keyboardType || "default"}
      />
      {children}
    </View>
  </LinearGradient>
);

/* -------------------------------
   LOGIN SCREEN
--------------------------------*/
export default function LoginScreen({ navigation }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const [loginSuccessModalVisible, setLoginSuccessModalVisible] =
    useState(false);

  /* NEW STATES FOR ERROR MODAL */
  const [errorModalVisible, setErrorModalVisible] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const showError = (msg) => {
    setErrorMessage(msg);
    setErrorModalVisible(true);
  };

  /* -------------------------------
      HANDLE LOGIN
  --------------------------------*/
  const handleLogin = async () => {
    if (!email.trim() || !password.trim()) {
      showError("Please fill in all fields.");
      return;
    }

    try {
      setLoading(true);

      const formData = new URLSearchParams();
      formData.append("username", email);
      formData.append("password", password);

      const response = await fetch(`${BASE_URL}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: formData.toString(),
      });

      const data = await response.json();

      if (!response.ok) {
        showError(data.detail || "Invalid email or password.");
        return;
      }

      const token = data.access_token;
      await AsyncStorage.setItem("access_token", token);

      // ⭐ SHOW SUCCESS MODAL
      setLoginSuccessModalVisible(true);

      setTimeout(() => {
        setLoginSuccessModalVisible(false);
        navigation.replace("Dashboard");
      }, 1200);
    } catch (error) {
      console.log("LOGIN ERROR:", error);
      showError(error.message || "Login failed");
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === "ios" ? "padding" : "height"}
        style={styles.keyboardView}
      >
        <ScrollView
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={{
            flexGrow: 1,
            paddingHorizontal: 24,
            paddingBottom: 20,
          }}
        >
          <View style={{ flex: 1 }}>
            {/* TITLE */}
            <View style={styles.header}>
              <MaskedView
                maskElement={<Text style={styles.title}>Welcome Back</Text>}
              >
                <LinearGradient colors={["#FFA726", "#FFD54F"]}>
                  <Text style={[styles.title, { opacity: 0 }]}>
                    Welcome Back
                  </Text>
                </LinearGradient>
              </MaskedView>
            </View>

            {/* FORM */}
            <View style={styles.form}>
              <Text style={styles.label}>Email</Text>
              <GradientInput
                value={email}
                onChangeText={setEmail}
                placeholder="Enter your email"
                keyboardType="email-address"
              />

              <Text style={styles.label}>Password</Text>
              <GradientInput
                value={password}
                onChangeText={setPassword}
                placeholder="Enter your password"
                secureTextEntry={!showPassword}
              >
                <TouchableOpacity
                  style={{ padding: 4 }}
                  onPress={() => setShowPassword(!showPassword)}
                >
                  <Icon
                    name={showPassword ? "eye-slash" : "eye"}
                    size={18}
                    color="#666"
                  />
                </TouchableOpacity>
              </GradientInput>

              <TouchableOpacity
                onPress={() => navigation.navigate("ForgotPassword")}
                style={styles.forgotPasswordContainer}
              >
                <Text style={styles.forgotPasswordText}>Forgot Password?</Text>
              </TouchableOpacity>

              {/* LOGIN BUTTON */}
              <TouchableOpacity
                style={styles.createButtonWrapper}
                onPress={handleLogin}
                disabled={loading}
              >
                <LinearGradient
                  colors={["#FFA726", "#FFD54F"]}
                  style={styles.createButton}
                >
                  {loading ? (
                    <ActivityIndicator color="#fff" />
                  ) : (
                    <Text style={styles.createButtonText}>Login</Text>
                  )}
                </LinearGradient>
              </TouchableOpacity>

              {/* SIGN UP */}
              <View style={[styles.signInContainer, { marginTop: 20 }]}>
                <Text style={styles.signInText}>Don't have an account? </Text>
                <TouchableOpacity onPress={() => navigation.navigate("Signup")}>
                  <Text style={styles.signInLink}>Sign Up</Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* ----------------------------------
          LOGIN SUCCESS MODAL
      ---------------------------------- */}
      <Modal
        visible={loginSuccessModalVisible}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.successModal}>
            <LinearGradient
              colors={["#FFA726", "#FFD54F"]}
              style={styles.successIcon}
            >
              <Icon name="check" size={30} color="#fff" />
            </LinearGradient>

            <Text style={styles.successTitle}>Login Successful</Text>
            <Text style={{ color: "#555", marginTop: -5 }}>Redirecting...</Text>
          </View>
        </View>
      </Modal>

      {/* ----------------------------------
          CUSTOM ERROR MODAL
      ---------------------------------- */}
      <Modal visible={errorModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.errorModal}>
            <LinearGradient
              colors={["#FF6B6B", "#FF8E8E"]}
              style={styles.errorIcon}
            >
              <Icon name="times" size={28} color="#fff" />
            </LinearGradient>

            <Text style={styles.errorTitle}>Error</Text>
            <Text style={styles.errorMessage}>{errorMessage}</Text>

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

/* -------------------------------
          STYLES
--------------------------------*/
const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: "#fff" },
  keyboardView: { flex: 1 },

  header: { alignItems: "center", marginBottom: 16 },
  title: { fontSize: 28, fontWeight: "bold", color: "#1a1a1a" },

  form: { width: "100%" },

  label: { fontSize: 14, fontWeight: "600", marginBottom: 8, color: "#1a1a1a" },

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

  forgotPasswordContainer: { alignSelf: "flex-end", marginBottom: 16 },
  forgotPasswordText: { fontSize: 13, color: "#FFC107", fontWeight: "600" },

  createButtonWrapper: {
    marginTop: 10,
    marginBottom: 24,
    borderRadius: 8,
    overflow: "hidden",
  },
  createButton: {
    paddingVertical: 16,
    alignItems: "center",
  },
  createButtonText: { color: "#fff", fontSize: 16, fontWeight: "600" },

  signInContainer: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 30,
  },
  signInText: { fontSize: 14, color: "#666" },
  signInLink: { fontSize: 14, color: "#FFC107", fontWeight: "600" },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.4)",
    justifyContent: "center",
    alignItems: "center",
  },

  /* SUCCESS MODAL */
  successModal: {
    width: SCREEN_WIDTH * 0.7,
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 30,
    paddingHorizontal: 20,
    alignItems: "center",
  },

  successIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  successTitle: {
    fontSize: 22,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#000",
  },

  /* ERROR MODAL */
  errorModal: {
    width: SCREEN_WIDTH * 0.7,
    backgroundColor: "#fff",
    borderRadius: 20,
    paddingVertical: 25,
    paddingHorizontal: 20,
    alignItems: "center",
  },

  errorIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 15,
  },

  errorTitle: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#000",
    marginBottom: 6,
  },

  errorMessage: {
    fontSize: 15,
    color: "#555",
    textAlign: "center",
    marginBottom: 16,
  },

  okButtonWrapper: {
    width: "50%",
    borderRadius: 10,
    overflow: "hidden",
  },

  okButton: {
    paddingVertical: 12,
    alignItems: "center",
  },

  okButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: 16,
  },
});
