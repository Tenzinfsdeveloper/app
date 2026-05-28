import React from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Platform,
} from "react-native";
import Icon from "react-native-vector-icons/FontAwesome";
import { LinearGradient } from "expo-linear-gradient";

export default function CustomFooter({ navigation, activeTab }) {
  const tabs = [
    { name: "Dashboard", icon: "home", route: "Dashboard" },
    { name: "Add", icon: "plus", route: "Add" },
    { name: "Categories", icon: "list", route: "Categories" },
    { name: "Settings", icon: "cog", route: "Settings" }, // replaced Reports
  ];

  return (
    <View style={styles.footerContainer}>
      {/* Gradient border around footer */}
      <LinearGradient
        colors={["#FFA726", "#FFD54F"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradientBorder}
      >
        <View style={styles.footerInner}>
          {tabs.map((tab) => {
            const isActive = activeTab === tab.route;

            return (
              <TouchableOpacity
                key={tab.route}
                style={styles.tabButton}
                activeOpacity={0.7}
                onPress={() => navigation.navigate(tab.route)}
              >
                <View style={styles.iconContainer}>
                  {isActive ? (
                    <LinearGradient
                      colors={["#FFA726", "#FFD54F"]}
                      start={{ x: 0, y: 0 }}
                      end={{ x: 0, y: 1 }}
                      style={styles.activeIconWrapper}
                    >
                      <Icon name={tab.icon} size={20} color="#fff" />
                    </LinearGradient>
                  ) : (
                    <Icon name={tab.icon} size={20} color="#999" />
                  )}
                </View>
                <Text
                  style={[
                    styles.tabText,
                    isActive && { color: "#FFA726", fontWeight: "600" },
                  ]}
                >
                  {tab.name}
                </Text>
              </TouchableOpacity>
            );
          })}
        </View>
      </LinearGradient>
    </View>
  );
}

const styles = StyleSheet.create({
  footerContainer: {
    position: "absolute",
    bottom: Platform.OS === "ios" ? 24 : 16,
    left: 20,
    right: 20,
    zIndex: 100,
  },

  gradientBorder: {
    borderRadius: 24,
    padding: 2, // gradient border thickness
  },

  footerInner: {
    flexDirection: "row",
    justifyContent: "space-around",
    alignItems: "center",
    backgroundColor: "#fff",
    borderRadius: 22,
    paddingVertical: 10,
    elevation: 10,
    shadowColor: "#000",
    shadowOpacity: 0.1,
    shadowOffset: { width: 0, height: 4 },
    shadowRadius: 6,
  },

  tabButton: {
    alignItems: "center",
    justifyContent: "center",
    flex: 1,
  },
  iconContainer: {
    marginBottom: 2,
  },
  activeIconWrapper: {
    borderRadius: 16,
    padding: 6,
    alignItems: "center",
    justifyContent: "center",
  },
  tabText: {
    fontSize: 12,
    color: "#999",
    marginTop: 2,
  },
});
