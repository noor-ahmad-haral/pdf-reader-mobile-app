import React, { useState } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  FileImage,
  FileText,
  CheckCircle,
  Image as ImageIcon,
} from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import * as ImagePicker from "expo-image-picker";

export default function ToolsScreen() {
  const insets = useSafeAreaInsets();

  const [converting, setConverting] = useState(false);
  const [selectedImage, setSelectedImage] = useState(null);

  const pickImage = async () => {
    try {
      const result = await ImagePicker.launchImageLibraryAsync({
        mediaTypes: ImagePicker.MediaTypeOptions.Images,
        allowsEditing: false,
        quality: 1,
      });

      if (result.canceled) return;

      setSelectedImage(result.assets[0]);
    } catch (error) {
      console.error("Error picking image:", error);
      Alert.alert("Error", "Failed to pick image");
    }
  };

  const convertToPDF = async () => {
    if (!selectedImage) {
      Alert.alert("Error", "Please select an image first");
      return;
    }

    try {
      setConverting(true);
      Alert.alert(
        "Not Available Offline",
        "Image to PDF conversion needs a backend service in this project. The local-only mode has this feature disabled.",
        [
          {
            text: "OK",
          },
        ]
      );
    } catch (error) {
      console.error("Error converting to PDF:", error);
      Alert.alert("Error", "Failed to convert image to PDF");
    } finally {
      setConverting(false);
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <StatusBar style="dark" />
      <View
        style={{
          paddingTop: insets.top + 20,
          paddingHorizontal: 20,
          paddingBottom: 16,
        }}
      >
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 24,
            color: "#111827",
          }}
        >
          Image to PDF
        </Text>
        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 14,
            color: "#6B7280",
            marginTop: 4,
          }}
        >
          Convert your images into PDF documents
        </Text>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{
          paddingBottom: insets.bottom + 80,
          paddingHorizontal: 20,
        }}
        showsVerticalScrollIndicator={false}
      >
        {/* How it works */}
        <View style={{ marginBottom: 32 }}>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 16,
              color: "#111827",
              marginBottom: 16,
            }}
          >
            How it works
          </Text>

          {[
            { step: 1, text: "Select an image from your gallery" },
            { step: 2, text: "Preview your selected image" },
            { step: 3, text: "Convert to PDF with one tap" },
          ].map((item) => (
            <View
              key={item.step}
              style={{
                flexDirection: "row",
                alignItems: "center",
                marginBottom: 12,
              }}
            >
              <View
                style={{
                  width: 32,
                  height: 32,
                  borderRadius: 16,
                  backgroundColor: "#EFF6FF",
                  alignItems: "center",
                  justifyContent: "center",
                  marginRight: 12,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 14,
                    color: "#2563EB",
                  }}
                >
                  {item.step}
                </Text>
              </View>
              <Text
                style={{
                  flex: 1,
                  fontFamily: "Inter_400Regular",
                  fontSize: 14,
                  color: "#6B7280",
                }}
              >
                {item.text}
              </Text>
            </View>
          ))}
        </View>

        {/* Image Selection */}
        <View style={{ marginBottom: 24 }}>
          {selectedImage ? (
            <View
              style={{
                backgroundColor: "#F0FDF4",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: "#86EFAC",
                padding: 16,
                marginBottom: 16,
              }}
            >
              <View
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  marginBottom: 8,
                }}
              >
                <CheckCircle
                  size={20}
                  color="#16A34A"
                  style={{ marginRight: 8 }}
                />
                <Text
                  style={{
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 14,
                    color: "#16A34A",
                  }}
                >
                  Image Selected
                </Text>
              </View>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 13,
                  color: "#15803D",
                }}
                numberOfLines={1}
              >
                {selectedImage.fileName || selectedImage.uri?.split("/").pop()}
              </Text>
            </View>
          ) : null}

          <TouchableOpacity
            onPress={pickImage}
            disabled={uploading || converting}
            style={{
              backgroundColor: selectedImage ? "#F9FAFB" : "#2563EB",
              borderRadius: 12,
              borderWidth: 1,
              borderColor: selectedImage ? "#E5E7EB" : "#2563EB",
              padding: 20,
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <View
              style={{
                width: 56,
                height: 56,
                borderRadius: 28,
                backgroundColor: selectedImage
                  ? "#EFF6FF"
                  : "rgba(255, 255, 255, 0.2)",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 12,
              }}
            >
              <ImageIcon
                size={28}
                color={selectedImage ? "#2563EB" : "#FFFFFF"}
              />
            </View>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 16,
                color: selectedImage ? "#2563EB" : "#FFFFFF",
                marginBottom: 4,
              }}
            >
              {selectedImage ? "Change Image" : "Select Image"}
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 13,
                color: selectedImage ? "#6B7280" : "rgba(255, 255, 255, 0.8)",
              }}
            >
              Choose from your photo library
            </Text>
          </TouchableOpacity>

          {selectedImage && (
            <TouchableOpacity
              onPress={convertToPDF}
              disabled={converting || uploading}
              style={{
                backgroundColor: "#16A34A",
                borderRadius: 12,
                padding: 16,
                alignItems: "center",
                flexDirection: "row",
                justifyContent: "center",
              }}
            >
              {converting || uploading ? (
                <ActivityIndicator
                  size="small"
                  color="#FFFFFF"
                  style={{ marginRight: 8 }}
                />
              ) : (
                <FileText
                  size={20}
                  color="#FFFFFF"
                  style={{ marginRight: 8 }}
                />
              )}
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 16,
                  color: "#FFFFFF",
                }}
              >
                {converting
                  ? "Converting..."
                  : uploading
                    ? "Uploading..."
                    : "Convert to PDF"}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Supported Formats */}
        <View
          style={{
            backgroundColor: "#F9FAFB",
            borderRadius: 12,
            borderWidth: 1,
            borderColor: "#E5E7EB",
            padding: 16,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 14,
              color: "#111827",
              marginBottom: 8,
            }}
          >
            Supported Formats
          </Text>
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 13,
              color: "#6B7280",
            }}
          >
            JPG, JPEG, PNG, HEIC, and most image formats
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
