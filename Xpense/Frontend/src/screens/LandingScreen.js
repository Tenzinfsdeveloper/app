import React from "react";
import {
  View,
  Text,
  StyleSheet,
  Image,
  TouchableOpacity,
  Dimensions,
  ScrollView,
  PixelRatio,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { MaterialCommunityIcons } from "@expo/vector-icons";

const { width, height } = Dimensions.get("window");

// Responsive font scaling using PixelRatio
const scaleFont = (size) => {
  const scale = width / 375; // base width (iPhone 8)
  const newSize = size * scale;
  return Math.round(PixelRatio.roundToNearestPixel(newSize));
};

// Responsive height based on screen size
const hp = (percentage) => (height * percentage) / 100;

// Responsive width based on screen size
const wp = (percentage) => (width * percentage) / 100;

export default function LandingScreen({ navigation }) {
  return (
    <LinearGradient
      colors={["#FFA500", "#FFD700"]}
      start={{ x: 0, y: 0 }}
      end={{ x: 0, y: 1 }}
      style={styles.container}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContainer}
        showsVerticalScrollIndicator={false}
      >
        {/* Main logo */}
        <Image source={require("../../assets/logo1.png")} style={styles.logo} />

        <Text style={styles.title}>Welcome to Expense Tracker</Text>
        <Text style={styles.subtitle}>
          Take control of your expenses with smart tracking and insights
        </Text>

        {/* Features section */}
        <View style={styles.features}>
          <View style={styles.featureItem}>
            <MaterialCommunityIcons
              name="receipt"
              size={scaleFont(28)}
              color="#fff"
              style={styles.featureIcon}
            />
            <Text style={styles.featureText}>Capture receipts instantly</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialCommunityIcons
              name="chart-bar"
              size={scaleFont(28)}
              color="#fff"
              style={styles.featureIcon}
            />
            <Text style={styles.featureText}>Track spending patterns</Text>
          </View>
          <View style={styles.featureItem}>
            <MaterialCommunityIcons
              name="lightbulb-on-outline"
              size={scaleFont(28)}
              color="#fff"
              style={styles.featureIcon}
            />
            <Text style={styles.featureText}>Get spending insights</Text>
          </View>
        </View>

        {/* Buttons */}
        <TouchableOpacity
          style={styles.getStartedButton}
          onPress={() => navigation.navigate("Signup")}
        >
          <Text style={styles.buttonText}>Get Started</Text>
        </TouchableOpacity>

        <TouchableOpacity onPress={() => navigation.navigate("Login")}>
          <Text style={styles.loginText}>I already have an account</Text>
        </TouchableOpacity>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  scrollContainer: {
    flexGrow: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: wp(5),
    paddingVertical: hp(5),
  },
  logo: {
    width: wp(40),
    height: wp(40),
    marginBottom: hp(3),
    resizeMode: "contain",
  },
  title: {
    fontSize: scaleFont(26),
    fontWeight: "bold",
    color: "#fff",
    marginBottom: hp(1.5),
    textAlign: "center",
  },
  subtitle: {
    fontSize: scaleFont(16),
    color: "#fff",
    textAlign: "center",
    marginBottom: hp(4),
    lineHeight: scaleFont(22),
  },
  features: {
    width: "100%",
    marginBottom: hp(5),
  },
  featureItem: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: hp(2),
  },

  featureIcon: {
    marginRight: wp(3),
  },
  featureText: {
    color: "#fff",
    fontSize: scaleFont(16),
    flexShrink: 1,
  },
  getStartedButton: {
    backgroundColor: "#fff",
    paddingVertical: hp(1.5),
    paddingHorizontal: wp(20),
    borderRadius: 25,
    marginBottom: hp(2),
  },
  buttonText: {
    color: "#FFA500",
    fontSize: scaleFont(18),
    fontWeight: "bold",
    textAlign: "center",
  },
  loginText: {
    color: "#fff",
    fontSize: scaleFont(16),
    textDecorationLine: "underline",
    textAlign: "center", // ensures wrapping
    flexWrap: "wrap", // allows wrapping if needed
  },
});
