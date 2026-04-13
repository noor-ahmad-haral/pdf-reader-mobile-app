import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  FileText,
  Plus,
  Clock,
  Star,
  ArrowRight,
  Search,
} from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import { useRouter } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import useUpload from "@/utils/useUpload";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function HomeDashboard() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [upload, { loading: uploading }] = useUpload();

  const [recentFiles, setRecentFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchRecentFiles();
  }, []);

  const fetchRecentFiles = async () => {
    try {
      const storedFiles = await AsyncStorage.getItem("my_local_files");
      const parsedFiles = storedFiles ? JSON.parse(storedFiles) : [];
      setRecentFiles(parsedFiles.slice(0, 5));
    } catch (error) {
      console.error("Error fetching files:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchRecentFiles();
  };

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];

      // Upload the file
      const { url, mimeType, error } = await upload({ reactNativeAsset: file });

      if (error) {
        console.error("Upload error:", error);
        return;
      }

      const newFile = {
        id: Date.now().toString(),
        fileName: file.name,
        fileUrl: url,
        fileSize: file.size,
        mimeType: mimeType || "application/pdf",
        createdAt: new Date().toISOString(),
      };

      const storedFiles = await AsyncStorage.getItem("my_local_files");
      const parsedFiles = storedFiles ? JSON.parse(storedFiles) : [];
      await AsyncStorage.setItem("my_local_files", JSON.stringify([newFile, ...parsedFiles]));

      // Refresh the list
      fetchRecentFiles();
    } catch (error) {
      console.error("Error picking document:", error);
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes < 1024) return bytes + " B";
    if (bytes < 1024 * 1024) return (bytes / 1024).toFixed(1) + " KB";
    return (bytes / (1024 * 1024)).toFixed(1) + " MB";
  };

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

    if (diffDays === 0) return "Today";
    if (diffDays === 1) return "Yesterday";
    if (diffDays < 7) return `${diffDays} days ago`;

    return date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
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
        <View
          style={{
            flexDirection: "row",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <View>
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 14,
                color: "#6B7280",
              }}
            >
              Welcome back,
            </Text>
            <Text
              style={{
                fontFamily: "Inter_600SemiBold",
                fontSize: 24,
                color: "#111827",
              }}
            >
              PDF Reader
            </Text>
          </View>
          <TouchableOpacity
            style={{
              width: 40,
              height: 40,
              borderRadius: 20,
              backgroundColor: "#F9FAFB",
              borderWidth: 1,
              borderColor: "#E5E7EB",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Search size={20} color="#6B7280" />
          </TouchableOpacity>
        </View>
      </View>

      <ScrollView
        style={{ flex: 1 }}
        contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
        showsVerticalScrollIndicator={false}
        refreshControl={
          <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
        }
      >
        {/* Quick Stats/Cards */}
        <View style={{ paddingHorizontal: 20, marginBottom: 32 }}>
          <TouchableOpacity
            onPress={() => router.push("/(tabs)/tools")}
            style={{
              backgroundColor: "#2563EB",
              borderRadius: 12,
              padding: 20,
              flexDirection: "row",
              alignItems: "center",
              justifyContent: "space-between",
            }}
          >
            <View>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 18,
                  color: "#FFFFFF",
                  marginBottom: 4,
                }}
              >
                Image to PDF
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 13,
                  color: "rgba(255, 255, 255, 0.8)",
                  marginBottom: 12,
                }}
              >
                Convert images to PDF instantly
              </Text>
              <View
                style={{
                  backgroundColor: "#FFFFFF",
                  borderRadius: 999,
                  alignSelf: "flex-start",
                  paddingHorizontal: 16,
                  paddingVertical: 8,
                }}
              >
                <Text
                  style={{
                    fontFamily: "Inter_600SemiBold",
                    fontSize: 13,
                    color: "#2563EB",
                  }}
                >
                  Convert Now
                </Text>
              </View>
            </View>
            <View
              style={{
                width: 80,
                height: 80,
                backgroundColor: "rgba(255, 255, 255, 0.1)",
                borderRadius: 40,
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Plus size={32} color="#FFFFFF" />
            </View>
          </TouchableOpacity>
        </View>

        {/* Categories (Pills) */}
        <View style={{ paddingHorizontal: 20, marginBottom: 24 }}>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 16,
              color: "#111827",
              marginBottom: 16,
            }}
          >
            Library
          </Text>
          <View style={{ flexDirection: "row", flexWrap: "wrap", gap: 10 }}>
            {["All Files", "Recent", "Starred", "Transferred"].map(
              (label, index) => (
                <TouchableOpacity
                  key={label}
                  style={{
                    backgroundColor: index === 0 ? "#EFF6FF" : "#FFFFFF",
                    borderWidth: 1,
                    borderColor: index === 0 ? "#2563EB" : "#E5E7EB",
                    borderRadius: 999,
                    paddingHorizontal: 16,
                    paddingVertical: 8,
                  }}
                >
                  <Text
                    style={{
                      fontFamily: "Inter_500Medium",
                      fontSize: 13,
                      color: index === 0 ? "#2563EB" : "#6B7280",
                    }}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              ),
            )}
          </View>
        </View>

        {/* Recent Files Section */}
        <View style={{ paddingHorizontal: 20 }}>
          <View
            style={{
              flexDirection: "row",
              justifyContent: "space-between",
              alignItems: "center",
              marginBottom: 16,
            }}
          >
            <View
              style={{ flexDirection: "row", alignItems: "center", gap: 8 }}
            >
              <Clock size={18} color="#6B7280" />
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 16,
                  color: "#111827",
                }}
              >
                Recent Files
              </Text>
            </View>
            <TouchableOpacity
              onPress={() => router.push("/(tabs)/files")}
              style={{ flexDirection: "row", alignItems: "center", gap: 4 }}
            >
              <Text
                style={{
                  fontFamily: "Inter_500Medium",
                  fontSize: 13,
                  color: "#2563EB",
                }}
              >
                See All
              </Text>
              <ArrowRight size={14} color="#2563EB" />
            </TouchableOpacity>
          </View>

          {loading ? (
            <View style={{ alignItems: "center", paddingVertical: 40 }}>
              <ActivityIndicator size="large" color="#2563EB" />
            </View>
          ) : recentFiles.length === 0 ? (
            <View style={{ alignItems: "center", paddingVertical: 40 }}>
              <FileText size={48} color="#D1D5DB" />
              <Text
                style={{
                  fontFamily: "Inter_500Medium",
                  fontSize: 16,
                  color: "#6B7280",
                  marginTop: 12,
                }}
              >
                No files yet
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 14,
                  color: "#9CA3AF",
                  marginTop: 4,
                }}
              >
                Upload your first PDF or image
              </Text>
            </View>
          ) : (
            recentFiles.map((file) => (
              <TouchableOpacity
                key={file.id}
                onPress={() => router.push(`/viewer/${file.id}`)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  backgroundColor: "#FFFFFF",
                  borderRadius: 12,
                  borderWidth: 1,
                  borderColor: "#E5E7EB",
                  padding: 12,
                  marginBottom: 12,
                }}
              >
                <View
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 8,
                    backgroundColor: "#F9FAFB",
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: "#E5E7EB",
                  }}
                >
                  <FileText size={20} color="#2563EB" />
                </View>
                <View style={{ flex: 1, marginLeft: 12 }}>
                  <Text
                    style={{
                      fontFamily: "Inter_600SemiBold",
                      fontSize: 14,
                      color: "#111827",
                    }}
                    numberOfLines={1}
                  >
                    {file.name}
                  </Text>
                  <View
                    style={{
                      flexDirection: "row",
                      alignItems: "center",
                      gap: 8,
                      marginTop: 2,
                    }}
                  >
                    <Text
                      style={{
                        fontFamily: "Inter_400Regular",
                        fontSize: 12,
                        color: "#6B7280",
                      }}
                    >
                      {formatFileSize(file.file_size)}
                    </Text>
                    <View
                      style={{
                        width: 3,
                        height: 3,
                        borderRadius: 1.5,
                        backgroundColor: "#D1D5DB",
                      }}
                    />
                    <Text
                      style={{
                        fontFamily: "Inter_400Regular",
                        fontSize: 12,
                        color: "#6B7280",
                      }}
                    >
                      {formatDate(file.created_at)}
                    </Text>
                  </View>
                </View>
                {file.starred && (
                  <Star
                    size={16}
                    color="#F59E0B"
                    fill="#F59E0B"
                    style={{ marginLeft: 8 }}
                  />
                )}
              </TouchableOpacity>
            ))
          )}
        </View>

        {/* Quick Tools */}
        <View style={{ paddingHorizontal: 20, marginTop: 12 }}>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 16,
              color: "#111827",
              marginBottom: 16,
            }}
          >
            Quick Tools
          </Text>
          <View style={{ flexDirection: "row", gap: 12 }}>
            <TouchableOpacity
              onPress={handlePickDocument}
              style={{
                flex: 1,
                backgroundColor: "#F9FAFB",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: "#E5E7EB",
                padding: 16,
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: "#EFF6FF",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 8,
                }}
              >
                <FileText size={20} color="#2563EB" />
              </View>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 13,
                  color: "#111827",
                }}
              >
                Scan PDF
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={{
                flex: 1,
                backgroundColor: "#F9FAFB",
                borderRadius: 12,
                borderWidth: 1,
                borderColor: "#E5E7EB",
                padding: 16,
                alignItems: "center",
              }}
            >
              <View
                style={{
                  width: 40,
                  height: 40,
                  borderRadius: 20,
                  backgroundColor: "#F0FDF4",
                  alignItems: "center",
                  justifyContent: "center",
                  marginBottom: 8,
                }}
              >
                <Plus size={20} color="#16A34A" />
              </View>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 13,
                  color: "#111827",
                }}
              >
                Merge
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    </View>
  );
}
