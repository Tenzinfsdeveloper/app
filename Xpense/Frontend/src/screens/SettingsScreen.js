import React, { useState, useRef, useEffect } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  Image,
  ScrollView,
  Animated,
  Dimensions,
  SafeAreaView,
  Modal,
  TextInput,
  ActivityIndicator,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import { LinearGradient } from "expo-linear-gradient";
import MaskedView from "@react-native-masked-view/masked-view";
import * as ImagePicker from "expo-image-picker";
import AsyncStorage from "@react-native-async-storage/async-storage";
import CustomFooter from "../components/CustomFooter";
import { BASE_URL } from "../config/api";


const { width: SCREEN_WIDTH } = Dimensions.get("window");
const scale = (size) => (SCREEN_WIDTH / 375) * size;

/* Backend URL */
// const BASE_URL = "http://192.168.1.202:8000";

/* Cloudinary Upload */
const uploadProfileToCloudinary = async (uri) => {
  try {
    const data = new FormData();
    data.append("file", { uri, type: "image/jpeg", name: "profile.jpg" });
    data.append("upload_preset", "Expenses");
    data.append("cloud_name", "doim5kelx");
    data.append("folder", "users/profiles/");

    const res = await fetch(
      "https://api.cloudinary.com/v1_1/doim5kelx/image/upload",
      {
        method: "POST",
        body: data,
      }
    );

    const cloudData = await res.json();
    return cloudData.secure_url || null;
  } catch (err) {
    return null;
  }
};

export default function SettingsScreen({ navigation }) {
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [notificationsEnabled, setNotificationsEnabled] = useState(false);

  const [modalVisible, setModalVisible] = useState(false);
  const [profileImage, setProfileImage] = useState(
    "https://i.pravatar.cc/150?img=32"
  );
  const [userName, setUserName] = useState("Jane Doe");
  const [userEmail, setUserEmail] = useState("jane.doe@example.com");

  const [loadingUser, setLoadingUser] = useState(false);
  const [savingProfile, setSavingProfile] = useState(false);

  // 🔥 ADDED
  const [logoutModalVisible, setLogoutModalVisible] = useState(false);
  const [logoutSuccessModalVisible, setLogoutSuccessModalVisible] =
    useState(false);

  /* Load user data */
  useEffect(() => {
    const fetchUserProfile = async () => {
      try {
        setLoadingUser(true);
        const token = await AsyncStorage.getItem("access_token");
        if (!token) return;

        const res = await fetch(`${BASE_URL}/users/me`, {
          headers: { Authorization: `Bearer ${token}` },
        });

        if (!res.ok) return;

        const user = await res.json();
        setUserName(user.name || "");
        setUserEmail(user.email || "");
        setProfileImage(
          user.profile_image || "https://i.pravatar.cc/150?img=32"
        );
      } catch (err) {
      } finally {
        setLoadingUser(false);
      }
    };

    fetchUserProfile();
  }, []);

  /* Logout */
  const handleLogout = () => {
    setLogoutModalVisible(true);
  };

  /* Confirm Logout */
  const confirmLogout = () => {
    setLogoutModalVisible(false);
    setLogoutSuccessModalVisible(true);

    setTimeout(() => {
      setLogoutSuccessModalVisible(false);
      navigation.replace("Login");
    }, 1200);
  };

  /* Pick Image */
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

  /* Save Profile */
  const handleSaveProfile = async () => {
    try {
      setSavingProfile(true);
      const token = await AsyncStorage.getItem("access_token");
      if (!token) return;

      let finalImageUrl = profileImage;

      if (profileImage.startsWith("file:")) {
        const uploadedUrl = await uploadProfileToCloudinary(profileImage);
        if (uploadedUrl) finalImageUrl = uploadedUrl;
      }

      const res = await fetch(`${BASE_URL}/users/me`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ name: userName, profile_image: finalImageUrl }),
      });

      const data = await res.json();
      if (res.ok) {
        setUserName(data.name);
        setProfileImage(data.profile_image);
        setModalVisible(false);
      }
    } finally {
      setSavingProfile(false);
    }
  };

  /* Gradient Icon */
  const GradientIcon = ({ name, size }) => (
    <MaskedView maskElement={<Icon name={name} size={size} color="#000" />}>
      <LinearGradient
        colors={["#FFA726", "#FFD54F"]}
        style={{ width: size, height: size }}
      />
    </MaskedView>
  );

  /* Switch */
  const GradientSwitch = ({ value, onToggle }) => {
    const anim = useRef(new Animated.Value(value ? 1 : 0)).current;

    useEffect(() => {
      Animated.timing(anim, {
        toValue: value ? 1 : 0,
        duration: 250,
        useNativeDriver: true,
      }).start();
    }, [value]);

    const translateX = anim.interpolate({
      inputRange: [0, 1],
      outputRange: [0, scale(22)],
    });

    return (
      <TouchableOpacity onPress={onToggle}>
        <LinearGradient
          colors={["#FFA726", "#FFD54F"]}
          style={styles.switchTrack}
        >
          <Animated.View
            style={[styles.switchThumb, { transform: [{ translateX }] }]}
          >
            <Text style={styles.thumbLabel}>{value ? "ON" : "OFF"}</Text>
          </Animated.View>
        </LinearGradient>
      </TouchableOpacity>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView contentContainerStyle={styles.scrollContainer}>
        {/* HEADER */}
        <View style={styles.header}>
          <MaskedView maskElement={<Text style={styles.title}>Settings</Text>}>
            <LinearGradient colors={["#FFA726", "#FFD54F"]}>
              <Text style={[styles.title, { opacity: 0 }]}>Settings</Text>
            </LinearGradient>
          </MaskedView>
          <Text style={styles.subtitle}>
            Manage your account and preferences
          </Text>
        </View>

        {/* LOADING */}
        {loadingUser && <ActivityIndicator size="large" color="#FFA726" />}

        {/* PROFILE CARD */}
        <View style={styles.gradientCardBorder}>
          <View style={styles.cardInner}>
            <TouchableOpacity onPress={() => setModalVisible(true)}>
              <View style={styles.profileCard}>
                <Image source={{ uri: profileImage }} style={styles.avatar} />
                <View>
                  <Text style={styles.userName}>{userName}</Text>
                  <Text style={styles.userEmail}>{userEmail}</Text>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        </View>

        {/* GENERAL */}
        <Text style={styles.sectionTitle}>General</Text>

        <View style={styles.gradientCardBorder}>
          <View style={styles.cardInner}>
            <View style={styles.optionRowCompact}>
              <GradientIcon name="bell" size={scale(18)} />
              <Text style={styles.optionText}>Notifications</Text>
              <GradientSwitch
                value={notificationsEnabled}
                onToggle={() => setNotificationsEnabled(!notificationsEnabled)}
              />
            </View>

            <View style={styles.optionRowCompact}>
              <GradientIcon name="moon-o" size={scale(18)} />
              <Text style={styles.optionText}>Dark Mode</Text>
              <GradientSwitch
                value={isDarkMode}
                onToggle={() => setIsDarkMode(!isDarkMode)}
              />
            </View>
          </View>
        </View>

        {/* EXPENSE MANAGEMENT */}
        <Text style={styles.sectionTitle}>Expense Management</Text>

        <View style={styles.gradientCardBorder}>
          <View style={styles.cardInner}>
            <TouchableOpacity
              style={styles.optionRowCompact}
              onPress={() => navigation.navigate("SavingPlanScreen")}
            >
              <GradientIcon name="bank" size={scale(18)} />
              <Text style={styles.optionText}>Saving Plan</Text>
              <GradientIcon name="angle-right" size={scale(18)} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionRowCompact}
              onPress={() => navigation.navigate("BudgetLimitScreen")}
            >
              <GradientIcon name="money" size={scale(18)} />
              <Text style={styles.optionText}>Budget Limit</Text>
              <GradientIcon name="angle-right" size={scale(18)} />
            </TouchableOpacity>
          </View>
        </View>

        {/* ACCOUNT */}
        <Text style={styles.sectionTitle}>Account</Text>

        <View style={styles.gradientCardBorder}>
          <View style={styles.cardInner}>
            <TouchableOpacity
              style={styles.optionRowCompact}
              onPress={() => navigation.navigate("ChangePasswordScreen")}
            >
              <GradientIcon name="lock" size={scale(18)} />
              <Text style={styles.optionText}>Change Password</Text>
              <GradientIcon name="angle-right" size={scale(18)} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionRowCompact}
              onPress={() => setModalVisible(true)}
            >
              <GradientIcon name="user" size={scale(18)} />
              <Text style={styles.optionText}>Edit Profile</Text>
              <GradientIcon name="angle-right" size={scale(18)} />
            </TouchableOpacity>
          </View>
        </View>

        {/* LOGOUT */}
        <TouchableOpacity
          style={styles.addButtonWrapper}
          onPress={handleLogout}
        >
          <LinearGradient
            colors={["#FFA726", "#FFD54F"]}
            style={styles.addButton}
          >
            <Text style={styles.addButtonText}>Logout</Text>
          </LinearGradient>
        </TouchableOpacity>
      </ScrollView>

      <CustomFooter navigation={navigation} activeTab="Settings" />

      {/* PROFILE MODAL */}
      <Modal animationType="fade" transparent visible={modalVisible}>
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
                    <Icon name="camera" size={18} color="#fff" />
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
              onPress={handleSaveProfile}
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

            <TouchableOpacity onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelBtn}>Cancel</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>

      {/* 🔥 LOGOUT CONFIRMATION MODAL */}
      <Modal visible={logoutModalVisible} transparent animationType="fade">
        <View style={styles.modalOverlay}>
          <View style={styles.editProfileModal}>
            <Text style={styles.editTitle}>Logout</Text>
            <Text style={{ color: "#555", marginBottom: 20 }}>
              Are you sure you want to log out?
            </Text>

            <View style={{ width: "100%", flexDirection: "row" }}>
              <TouchableOpacity
                style={[
                  styles.saveBtn,
                  { backgroundColor: "#FF8A80", flex: 1, borderRadius: 8 },
                ]}
                onPress={() => setLogoutModalVisible(false)}
              >
                <Text style={{ color: "#fff", fontWeight: "600" }}>Cancel</Text>
              </TouchableOpacity>

              <LinearGradient
                colors={["#FFA726", "#FFD54F"]}
                style={[
                  styles.saveBtn,
                  { flex: 1, marginLeft: 10, borderRadius: 8 },
                ]}
              >
                <TouchableOpacity
                  style={{
                    flex: 1,
                    justifyContent: "center",
                    alignItems: "center",
                  }}
                  onPress={confirmLogout}
                >
                  <Text style={{ color: "#fff", fontWeight: "600" }}>
                    Logout
                  </Text>
                </TouchableOpacity>
              </LinearGradient>
            </View>
          </View>
        </View>
      </Modal>

      {/* 🔥 LOGOUT SUCCESS MODAL */}
      <Modal
        visible={logoutSuccessModalVisible}
        transparent
        animationType="fade"
      >
        <View style={styles.modalOverlay}>
          <View style={styles.editProfileModal}>
            <LinearGradient
              colors={["#FFA726", "#FFD54F"]}
              style={{
                width: 70,
                height: 70,
                borderRadius: 35,
                justifyContent: "center",
                alignItems: "center",
                marginBottom: 15,
              }}
            >
              <Icon name="check" size={30} color="#fff" />
            </LinearGradient>

            <Text style={styles.editTitle}>Logout Successful</Text>
            <Text style={{ color: "#555", marginTop: -5 }}>Redirecting...</Text>
          </View>
        </View>
      </Modal>
    </SafeAreaView>
  );
}

/* ==========================
        STYLES
========================== */
const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#fff" },
  scrollContainer: { paddingBottom: scale(90), paddingHorizontal: scale(16) },

  header: { alignItems: "center", marginBottom: scale(20) },
  title: { fontSize: scale(28), fontWeight: "bold", color: "#1a1a1a" },
  subtitle: { fontSize: scale(14), color: "#666", marginTop: scale(8) },

  sectionTitle: {
    fontSize: scale(16),
    fontWeight: "600",
    marginTop: scale(10),
    marginBottom: scale(10),
    color: "#1a1a1a",
  },

  gradientCardBorder: {
    borderRadius: scale(8),
    padding: 1,
    backgroundColor: "#FFD54F",
    marginBottom: scale(16),
  },
  cardInner: {
    backgroundColor: "#f5f5f5",
    borderRadius: scale(8),
    padding: scale(12),
  },

  profileCard: { flexDirection: "row", alignItems: "center" },
  avatar: {
    width: scale(60),
    height: scale(60),
    borderRadius: scale(30),
    marginRight: scale(12),
  },
  userName: { fontSize: scale(18), fontWeight: "bold", color: "#1a1a1a" },
  userEmail: { fontSize: scale(14), color: "#666" },

  optionRowCompact: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingVertical: scale(10),
    paddingHorizontal: scale(12),
    borderRadius: scale(8),
    backgroundColor: "#f5f5f5",
    marginBottom: scale(8),
  },
  optionText: {
    flex: 1,
    marginLeft: scale(12),
    fontSize: scale(15),
    color: "#1a1a1a",
  },

  switchTrack: {
    width: scale(55),
    height: scale(30),
    borderRadius: scale(15),
    padding: scale(2),
    justifyContent: "center",
  },
  switchThumb: {
    width: scale(30),
    height: scale(30),
    borderRadius: scale(15),
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  thumbLabel: {
    fontSize: scale(10),
    fontWeight: "700",
  },

  addButtonWrapper: {
    borderRadius: scale(8),
    overflow: "hidden",
    marginTop: scale(10),
    marginBottom: scale(30),
  },
  addButton: {
    paddingVertical: scale(14),
    alignItems: "center",
    justifyContent: "center",
  },
  addButtonText: { color: "#fff", fontSize: scale(16), fontWeight: "600" },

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
    elevation: 10,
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
});
