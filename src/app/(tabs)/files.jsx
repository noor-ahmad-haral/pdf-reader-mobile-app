import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  TextInput,
  ActivityIndicator,
  RefreshControl,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Search,
  Filter,
  FileText,
  MoreVertical,
  LayoutGrid,
  List,
  Plus,
} from "lucide-react-native";
import { StatusBar } from "expo-status-bar";
import KeyboardAvoidingAnimatedView from "@/components/KeyboardAvoidingAnimatedView";
import { useRouter } from "expo-router";
import * as DocumentPicker from "expo-document-picker";
import useUpload from "@/utils/useUpload";
import AsyncStorage from "@react-native-async-storage/async-storage";

export default function FilesScreen() {
  const insets = useSafeAreaInsets();
  const router = useRouter();
  const [upload, { loading: uploading }] = useUpload();

  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [search, setSearch] = useState("");

  const normalizeFile = (file) => {
    const name = file.fileName ?? file.name ?? "Untitled PDF";
    const fileSize = Number(file.fileSize ?? file.file_size ?? 0);
    const createdAt = file.createdAt ?? file.created_at ?? new Date().toISOString();
    const fileUrl = file.fileUrl ?? file.file_url ?? file.url ?? "";
    return {
      ...file,
      id: String(file.id ?? file._id ?? `${name}-${createdAt}`),
      fileName: name,
      fileSize,
      createdAt,
      fileUrl,
    };
  };

  useEffect(() => {
    fetchFiles();
  }, [search]);

  const fetchFiles = async () => {
    try {
      const storedFiles = await AsyncStorage.getItem("my_local_files");
      let parsedFiles = storedFiles ? JSON.parse(storedFiles) : [];
      parsedFiles = parsedFiles.map(normalizeFile);
      
      if (search) {
        parsedFiles = parsedFiles.filter((f) =>
          (f.fileName || "").toLowerCase().includes(search.toLowerCase())
        );
      }
      
      setFiles(parsedFiles);
    } catch (error) {
      console.error("Error fetching files:", error);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  const onRefresh = () => {
    setRefreshing(true);
    fetchFiles();
  };

  const handlePickDocument = async () => {
    try {
      const result = await DocumentPicker.getDocumentAsync({
        type: "application/pdf",
        copyToCacheDirectory: true,
      });

      if (result.canceled) return;

      const file = result.assets[0];

      // "Upload" the file locally
      const { url, mimeType, error } = await upload({ reactNativeAsset: file });

      if (error) {
        console.error("Upload error:", error);
        return;
      }

      // Save to local database
      const newFile = {
        id: Date.now().toString(),
        fileName: file.name,
        fileUrl: url,
        fileSize: file.size,
        mimeType: mimeType || "application/pdf",
        createdAt: new Date().toISOString()
      };

      const storedFiles = await AsyncStorage.getItem("my_local_files");
      const parsedFiles = storedFiles ? JSON.parse(storedFiles) : [];
      
      await AsyncStorage.setItem(
        "my_local_files", 
        JSON.stringify([newFile, ...parsedFiles])
      );

      // Refresh the list
      fetchFiles();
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

    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <KeyboardAvoidingAnimatedView
      style={{ flex: 1, backgroundColor: "#FFFFFF" }}
      behavior="padding"
    >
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
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 24,
              color: "#111827",
            }}
          >
            My Files
          </Text>
          <TouchableOpacity
            onPress={handlePickDocument}
            disabled={uploading}
            style={{
              backgroundColor: "#2563EB",
              borderRadius: 20,
              width: 40,
              height: 40,
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {uploading ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Plus size={20} color="#FFFFFF" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      <View style={{ paddingHorizontal: 20, marginBottom: 16 }}>
        <View
          style={{
            flexDirection: "row",
            alignItems: "center",
            backgroundColor: "#F9FAFB",
            borderRadius: 10,
            paddingHorizontal: 12,
            height: 44,
            borderWidth: 1,
            borderColor: "#E5E7EB",
          }}
        >
          <Search size={18} color="#6B7280" />
          <TextInput
            placeholder="Search files..."
            value={search}
            onChangeText={setSearch}
            style={{
              flex: 1,
              marginLeft: 10,
              fontFamily: "Inter_400Regular",
              fontSize: 14,
              color: "#111827",
            }}
            placeholderTextColor="#9CA3AF"
          />
        </View>
      </View>

      <View
        style={{
          flexDirection: "row",
          justifyContent: "space-between",
          alignItems: "center",
          paddingHorizontal: 20,
          marginBottom: 12,
        }}
      >
        <View style={{ flexDirection: "row", gap: 8 }}>
          <TouchableOpacity
            style={{
              flexDirection: "row",
              alignItems: "center",
              gap: 4,
              backgroundColor: "#F9FAFB",
              paddingHorizontal: 10,
              paddingVertical: 6,
              borderRadius: 6,
              borderWidth: 1,
              borderColor: "#E5E7EB",
            }}
          >
            <Filter size={14} color="#6B7280" />
            <Text
              style={{
                fontFamily: "Inter_500Medium",
                fontSize: 12,
                color: "#6B7280",
              }}
            >
              Sort
            </Text>
          </TouchableOpacity>
        </View>
        <View style={{ flexDirection: "row", gap: 12 }}>
          <TouchableOpacity>
            <LayoutGrid size={20} color="#6B7280" />
          </TouchableOpacity>
          <TouchableOpacity>
            <List size={20} color="#2563EB" />
          </TouchableOpacity>
        </View>
      </View>

      {loading ? (
        <View
          style={{ flex: 1, alignItems: "center", justifyContent: "center" }}
        >
          <ActivityIndicator size="large" color="#2563EB" />
        </View>
      ) : (
        <ScrollView
          style={{ flex: 1 }}
          contentContainerStyle={{ paddingBottom: insets.bottom + 80 }}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
          }
        >
          {files.length === 0 ? (
            <View style={{ alignItems: "center", paddingTop: 60 }}>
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
                Tap the + button to add files
              </Text>
            </View>
          ) : (
            files.map((file) => (
              <TouchableOpacity
                key={file.id}
                onPress={() => router.push(`/viewer/${file.id}`)}
                style={{
                  flexDirection: "row",
                  alignItems: "center",
                  paddingVertical: 12,
                  paddingHorizontal: 20,
                  borderBottomWidth: 1,
                  borderBottomColor: "#F3F4F6",
                }}
              >
                <View
                  style={{
                    width: 40,
                    height: 40,
                    borderRadius: 8,
                    backgroundColor: "#F9FAFB",
                    alignItems: "center",
                    justifyContent: "center",
                    borderWidth: 1,
                    borderColor: "#E5E7EB",
                  }}
                >
                  <FileText size={18} color="#2563EB" />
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
                    {file.fileName}
                  </Text>
                  <Text
                    style={{
                      fontFamily: "Inter_400Regular",
                      fontSize: 12,
                      color: "#6B7280",
                      marginTop: 1,
                    }}
                  >
                    {formatFileSize(file.fileSize)} • {formatDate(file.createdAt)}
                  </Text>
                </View>
                <TouchableOpacity style={{ padding: 4 }}>
                  <MoreVertical size={18} color="#6B7280" />
                </TouchableOpacity>
              </TouchableOpacity>
            ))
          )}
        </ScrollView>
      )}
    </KeyboardAvoidingAnimatedView>
  );
}
