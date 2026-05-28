import React from "react";
import { View, TextInput, StyleSheet } from "react-native";
import { LinearGradient } from "expo-linear-gradient";

export default function GradientInput({
  value,
  onChangeText,
  placeholder,
  keyboardType = "default",
}) {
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
          keyboardType={keyboardType}
          autoCorrect={false}
          autoCapitalize="none"
        />
      </View>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  gradientBorder: { borderRadius: 8, padding: 1, marginBottom: 15 },
  inputWrapper: {
    backgroundColor: "#f5f5f5",
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
  },
  input: {
    fontSize: 15,
    color: "#1a1a1a",
  },
});
