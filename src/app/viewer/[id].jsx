import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  ActivityIndicator,
  Alert,
  Platform,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { ArrowLeft, Star, Trash2, Share2, Download } from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter, useLocalSearchParams } from "expo-router";
import { WebView } from "react-native-webview";
import AsyncStorage from "@react-native-async-storage/async-storage";
import * as FileSystem from "expo-file-system";
import * as Linking from "expo-linking";

export default function PDFViewer() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const { id } = useLocalSearchParams();
  const fileId = Array.isArray(id) ? id[0] : id;

  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(true);
  const [webViewLoading, setWebViewLoading] = useState(true);

  useEffect(() => {
    fetchFile();
  }, [fileId]);

  const fetchFile = async () => {
    try {
      const storedFiles = await AsyncStorage.getItem("my_local_files");
      const parsedFiles = storedFiles ? JSON.parse(storedFiles) : [];
      const targetFile = parsedFiles.find((item) => String(item.id) === String(fileId));
      setFile(targetFile ?? null);
    } catch (error) {
      console.error("Error fetching file:", error);
      Alert.alert("Error", "Failed to load file", [
        { text: "OK", onPress: () => router.back() },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const toggleStar = async () => {
    if (!file) return;

    try {
      const storedFiles = await AsyncStorage.getItem("my_local_files");
      const parsedFiles = storedFiles ? JSON.parse(storedFiles) : [];
      const updatedFiles = parsedFiles.map((item) => {
        if (String(item.id) === String(fileId)) {
          return { ...item, starred: !item.starred };
        }
        return item;
      });
      await AsyncStorage.setItem("my_local_files", JSON.stringify(updatedFiles));
      const updatedFile = updatedFiles.find((item) => String(item.id) === String(fileId));
      setFile(updatedFile ?? null);
    } catch (error) {
      console.error("Error updating file:", error);
      Alert.alert("Error", "Failed to update file");
    }
  };

  const deleteFile = async () => {
    Alert.alert(
      "Delete File",
      `Are you sure you want to delete "${file?.fileName}"?`,
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Delete",
          style: "destructive",
          onPress: async () => {
            try {
              const storedFiles = await AsyncStorage.getItem("my_local_files");
              const parsedFiles = storedFiles ? JSON.parse(storedFiles) : [];
              const updatedFiles = parsedFiles.filter(
                (item) => String(item.id) !== String(fileId)
              );
              await AsyncStorage.setItem("my_local_files", JSON.stringify(updatedFiles));

              Alert.alert("Success", "File deleted successfully");
              router.back();
            } catch (error) {
              console.error("Error deleting file:", error);
              Alert.alert("Error", "Failed to delete file");
            }
          },
        },
      ],
    );
  };

  if (loading) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <ActivityIndicator size="large" color="#2563EB" />
        <Text
          style={{
            fontFamily: "Inter_400Regular",
            fontSize: 14,
            color: "#6B7280",
            marginTop: 16,
          }}
        >
          Loading PDF...
        </Text>
      </View>
    );
  }

  if (!file) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#FFFFFF",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <Text
          style={{
            fontFamily: "Inter_600SemiBold",
            fontSize: 16,
            color: "#111827",
          }}
        >
          File not found
        </Text>
        <TouchableOpacity
          onPress={() => router.back()}
          style={{
            marginTop: 16,
            backgroundColor: "#2563EB",
            paddingHorizontal: 20,
            paddingVertical: 10,
            borderRadius: 8,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 14,
              color: "#FFFFFF",
            }}
          >
            Go Back
          </Text>
        </TouchableOpacity>
      </View>
    );
  }

  const pdfViewerUrl = file.fileUrl;

  const openPdfExternally = async () => {
    if (!pdfViewerUrl) {
      Alert.alert("Error", "Missing PDF file URL");
      return;
    }

    try {
      let targetUrl = pdfViewerUrl;

      if (Platform.OS === "android" && targetUrl.startsWith("file://")) {
        targetUrl = await FileSystem.getContentUriAsync(targetUrl);
      }

      const canOpen = await Linking.canOpenURL(targetUrl);
      if (!canOpen) {
        throw new Error("No app is available to open this PDF.");
      }

      await Linking.openURL(targetUrl);
    } catch (error) {
      console.error("Error opening PDF:", error);
      Alert.alert(
        "Unable to open PDF",
        "Please make sure you have a PDF viewer app installed on your device."
      );
    }
  };

  return (
    <View style={{ flex: 1, backgroundColor: "#FFFFFF" }}>
      <StatusBar style="dark" />

      {/* Header */}
      <View
        style={{
          paddingTop: insets.top + 12,
          paddingHorizontal: 16,
          paddingBottom: 12,
          backgroundColor: "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: "#E5E7EB",
        }}
      >
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            justifyContent: "space-between",
          }}
        >
          <TouchableOpacity
            onPress={() => router.back()}
            style={{
              width: 36,
              height: 36,
              borderRadius: 18,
              backgroundColor: "#F9FAFB",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ArrowLeft size={20} color="#111827" />
          </TouchableOpacity>

          <View style={{ flex: 1, marginHorizontal: 12 }}>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 16,
                color: "#111827",
              }}
              numberOfLines={1}
            >
              {file.fileName}
            </Text>
          </View>

          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              onPress={toggleStar}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: "#F9FAFB",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Star
                size={20}
                color={file.starred ? "#F59E0B" : "#6B7280"}
                fill={file.starred ? "#F59E0B" : "transparent"}
              />
            </TouchableOpacity>

            <TouchableOpacity
              onPress={deleteFile}
              style={{
                width: 36,
                height: 36,
                borderRadius: 18,
                backgroundColor: "#FEE2E2",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Trash2 size={20} color="#EF4444" />
            </TouchableOpacity>
          </View>
        </View>
      </View>

      {/* PDF Viewer */}
      <View style={{ flex: 1, position: "relative" }}>
        {Platform.OS === "web" ? (
          <WebView
            source={{ uri: pdfViewerUrl }}
            style={{ flex: 1, backgroundColor: "#525659" }}
            onLoadStart={() => setWebViewLoading(true)}
            onLoadEnd={() => setWebViewLoading(false)}
            onError={(syntheticEvent) => {
              const { nativeEvent } = syntheticEvent;
              console.error("WebView error: ", nativeEvent);
              Alert.alert(
                "Error Loading PDF",
                "Unable to display this PDF in web preview.",
                [{ text: "OK" }]
              );
            }}
            javaScriptEnabled={true}
            domStorageEnabled={true}
            startInLoadingState={false}
            scalesPageToFit={true}
            mixedContentMode="always"
          />
        ) : (
          <View
            style={{
              flex: 1,
              alignItems: "center",
              justifyContent: "center",
              paddingHorizontal: 24,
              backgroundColor: "#F9FAFB",
            }}
          >
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 16,
                color: "#111827",
                textAlign: "center",
                marginBottom: 8,
              }}
            >
              Open PDF with your device viewer
            </Text>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 13,
                color: "#6B7280",
                textAlign: "center",
                marginBottom: 18,
              }}
            >
              Inline PDF preview is limited on Android WebView in Expo Go.
            </Text>
            <TouchableOpacity
              onPress={openPdfExternally}
              style={{
                backgroundColor: "#2563EB",
                paddingHorizontal: 18,
                paddingVertical: 12,
                borderRadius: 8,
              }}
            >
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  color: "#FFFFFF",
                  fontSize: 14,
                }}
              >
                Open PDF
              </Text>
            </TouchableOpacity>
          </View>
        )}

        {webViewLoading && (
          <View
            style={{
              position: "absolute",
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              backgroundColor: "#525659",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <ActivityIndicator size="large" color="#FFFFFF" />
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 14,
                color: "#FFFFFF",
                marginTop: 16,
              }}
            >
              Loading PDF...
            </Text>
          </View>
        )}
      </View>
    </View>
  );
}
