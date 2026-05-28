// components/ProfileModal.js
import React, { useState } from "react";
import {
  View,
  Text,
  Modal,
  TouchableOpacity,
  Image,
  TextInput,
  StyleSheet,
  Alert,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import Icon from "react-native-vector-icons/FontAwesome";
import * as ImagePicker from "expo-image-picker";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

export default function ProfileModal({ visible, onClose }) {
  const [profileImage, setProfileImage] = useState(
    "https://i.pravatar.cc/150?img=32"
  );
  const [userName, setUserName] = useState("Jane Doe");
  const [userEmail, setUserEmail] = useState("jane.doe@example.com");

  const pickImage = async () => {
    const result = await ImagePicker.launchImageLibraryAsync({
      mediaTypes: ImagePicker.MediaTypeOptions.Images,
      allowsEditing: true,
      aspect: [1, 1],
      quality: 1,
    });
    if (!result.canceled) setProfileImage(result.assets[0].uri);
  };

  return (
    <Modal animationType="fade" transparent={true} visible={visible} onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.editProfileModal}>
          <Text style={styles.editTitle}>Edit Profile</Text>

          <View style={styles.profileImageWrapper}>
            <LinearGradient colors={["#FFA726", "#FFD54F"]} style={styles.imageGradientBorder}>
              <TouchableOpacity onPress={pickImage}>
                <Image source={{ uri: profileImage }} style={styles.profileImage} />
                <View style={styles.cameraButton}>
                  <Icon name="camera" size={18} color="#fff" />
                </View>
              </TouchableOpacity>
            </LinearGradient>
          </View>

          <Text style={styles.fieldLabel}>Full Name</Text>
          <TextInput
            style={styles.inputField}
            placeholder="Enter your full name"
            value={userName}
            onChangeText={setUserName}
          />

          <Text style={styles.fieldLabel}>Email</Text>
          <TextInput
            style={styles.inputField}
            placeholder="Enter your email"
            value={userEmail}
            onChangeText={setUserEmail}
            keyboardType="email-address"
          />

          <TouchableOpacity
            style={styles.saveBtnContainer}
            onPress={() => {
              Alert.alert("Profile Updated", "Your profile has been updated.");
              onClose();
            }}
          >
            <LinearGradient
              colors={["#FFA726", "#FFD54F"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.saveBtn}
            >
              <Text style={styles.saveBtnText}>Save Changes</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={onClose}>
            <Text style={styles.cancelBtn}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
}

const styles = StyleSheet.create({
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
    color: "#000",
    marginBottom: 15,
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
    color: "#333",
    marginBottom: 6,
    marginLeft: 5,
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
    fontSize: 15,
    color: "#000",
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
    justifyContent: "center",
    borderRadius: 10,
  },
  saveBtnText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "600",
  },
  cancelBtn: {
    marginTop: 12,
    fontSize: 14,
    color: "#666",
    textAlign: "center",
  },
});
