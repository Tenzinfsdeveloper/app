import React, { useState, useRef } from "react";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import { View, Text, StyleSheet, Modal, TouchableOpacity } from "react-native";

// Screens
import LandingScreen from "../screens/LandingScreen";
import LoginScreen from "../screens/LoginScreen";
import SignupScreen from "../screens/SignupScreen";
import DashboardScreen from "../screens/DashboardScreen";
import ForgotPasswordScreen from "../screens/ForgotPasswordScreen";
import AddScreen from "../screens/AddScreen";
import CategoriesScreen from "../screens/CategoriesScreen";
import SettingsScreen from "../screens/SettingsScreen";
import SavingPlanScreen from "../screens/SavingPlanScreen";
import BudgetLimitScreen from "../screens/BudgetLimitScreen";
import ChangePasswordScreen from "../screens/ChangePasswordScreen";
import NotificationScreen from "../screens/NotificationScreen";

const Stack = createNativeStackNavigator();

export default function AppNavigator() {
  const navigationRef = useRef();

  // 🔔 GLOBAL NOTIFICATION BADGE STATE
  const [notificationCount, setNotificationCount] = useState(0);

  // Logout Modal
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  return (
    <>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator
          initialRouteName="Landing"
          screenOptions={{
            headerBackground: () => (
              <LinearGradient
                colors={["#FFA500", "#FFD700"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 0, y: 1 }}
                style={{ flex: 1 }}
              />
            ),
            headerTintColor: "#fff",
            headerTitleStyle: { fontWeight: "bold" },
            animation: "none",
          }}
        >
          {/* AUTH SCREENS */}
          <Stack.Screen
            name="Landing"
            component={LandingScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Login"
            component={LoginScreen}
            options={{ title: "Login" }}
          />
          <Stack.Screen
            name="Signup"
            component={SignupScreen}
            options={{ title: "Sign Up" }}
          />
          <Stack.Screen
            name="ForgotPassword"
            component={ForgotPasswordScreen}
            options={{ title: "Forgot Password" }}
          />

          {/* ===========================================================
              DASHBOARD — MUST RECEIVE updateNotificationCount
          ============================================================ */}
          <Stack.Screen
            name="Dashboard"
            component={DashboardScreen}
            initialParams={{
              updateNotificationCount: setNotificationCount, // ⭐ REQUIRED
            }}
            options={({ navigation }) => ({
              headerShown: true,
              headerTitle: "",

              headerLeft: () => (
                <Ionicons
                  name="person-circle-outline"
                  size={28}
                  color="#fff"
                  style={{ marginLeft: 10 }}
                  onPress={() =>
                    navigation.setParams({ showProfileModal: true })
                  }
                />
              ),

              headerRight: () => (
                <View style={{ flexDirection: "row", marginRight: 10 }}>
                  {/* 🔔 NOTIFICATION ICON */}
                  <View>
                    <Ionicons
                      name="notifications-outline"
                      size={28}
                      color="#fff"
                      style={{ marginHorizontal: 10 }}
                      onPress={() =>
                        navigation.navigate("Notifications", {
                          updateNotificationCount: setNotificationCount,
                        })
                      }
                    />

                    {/* 🔥 BADGE */}
                    {notificationCount > 0 && (
                      <View style={styles.badgeContainer}>
                        <Text style={styles.badgeText}>
                          {notificationCount > 9 ? "9+" : notificationCount}
                        </Text>
                      </View>
                    )}
                  </View>

                  {/* LOGOUT */}
                  <MaterialIcons
                    name="logout"
                    size={28}
                    color="#fff"
                    style={{ marginHorizontal: 10 }}
                    onPress={() => setShowLogoutModal(true)}
                  />
                </View>
              ),
            })}
          />

          {/* APP SCREENS */}
          <Stack.Screen
            name="Add"
            component={AddScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Categories"
            component={CategoriesScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="Settings"
            component={SettingsScreen}
            options={{ headerShown: false }}
          />
          <Stack.Screen
            name="BudgetLimitScreen"
            component={BudgetLimitScreen}
            options={{ title: "Budget Limit" }}
          />
          <Stack.Screen
            name="SavingPlanScreen"
            component={SavingPlanScreen}
            options={{ title: "Saving Plan" }}
          />
          <Stack.Screen
            name="ChangePasswordScreen"
            component={ChangePasswordScreen}
            options={{ title: "Change Password" }}
          />

          {/* ===========================================================
              NOTIFICATION SCREEN — MUST ALSO RECEIVE updateNotificationCount
          ============================================================ */}
          <Stack.Screen
            name="Notifications"
            component={NotificationScreen}
            initialParams={{
              updateNotificationCount: setNotificationCount, // ⭐ REQUIRED
            }}
            options={{ title: "Notifications" }}
          />
        </Stack.Navigator>
      </NavigationContainer>

      {/* ===========================================================
             LOGOUT MODAL
      ============================================================ */}
      <Modal animationType="fade" transparent visible={showLogoutModal}>
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Logout</Text>
            <Text style={styles.modalText}>
              Are you sure you want to log out?
            </Text>

            <View style={styles.modalButtons}>
              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#ccc" }]}
                onPress={() => setShowLogoutModal(false)}
              >
                <Text style={styles.modalButtonText}>Cancel</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.modalButton, { backgroundColor: "#FFA726" }]}
                onPress={() => {
                  setShowLogoutModal(false);
                  navigationRef.current?.reset({
                    index: 0,
                    routes: [{ name: "Login" }],
                  });
                }}
              >
                <Text style={[styles.modalButtonText, { color: "#fff" }]}>
                  Logout
                </Text>
              </TouchableOpacity>
            </View>
          </View>
        </View>
      </Modal>
    </>
  );
}

/* ===========================================================
   STYLES
=========================================================== */
const styles = StyleSheet.create({
  badgeContainer: {
    position: "absolute",
    right: 6,
    top: -2,
    backgroundColor: "red",
    borderRadius: 8,
    minWidth: 15,
    height: 15,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 3,
  },
  badgeText: {
    color: "#fff",
    fontSize: 10,
    fontWeight: "bold",
  },

  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "80%",
    backgroundColor: "#fff",
    borderRadius: 16,
    padding: 20,
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 20,
    fontWeight: "bold",
    marginBottom: 10,
    color: "#333",
  },
  modalText: {
    fontSize: 16,
    color: "#555",
    marginBottom: 20,
    textAlign: "center",
  },
  modalButtons: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
  },
  modalButton: {
    flex: 1,
    paddingVertical: 10,
    borderRadius: 10,
    marginHorizontal: 5,
    alignItems: "center",
  },
  modalButtonText: {
    fontSize: 16,
    fontWeight: "bold",
  },
});
