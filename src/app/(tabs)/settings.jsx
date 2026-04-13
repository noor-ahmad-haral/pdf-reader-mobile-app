import React from "react";
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Switch,
  Alert,
} from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import {
  Bell,
  Smartphone,
  Info,
  ChevronRight,
  Star,
  Trash2,
  HelpCircle,
  FileText,
} from "lucide-react-native";
import { StatusBar } from "expo-status-bar";

export default function SettingsScreen() {
  const insets = useSafeAreaInsets();
  const [notifications, setNotifications] = React.useState(true);
  const [darkMode, setDarkMode] = React.useState(false);

  const SettingItem = ({
    icon: Icon,
    title,
    value,
    type = "link",
    onValueChange,
    onPress,
  }) => (
    <TouchableOpacity
      style={{
        flexDirection: "row",
        alignItems: "center",
        paddingVertical: 16,
        borderBottomWidth: 1,
        borderBottomColor: "#F3F4F6",
      }}
      disabled={type === "switch"}
      onPress={onPress}
    >
      <View
        style={{
          width: 32,
          height: 32,
          borderRadius: 8,
          backgroundColor: "#F9FAFB",
          alignItems: "center",
          justifyContent: "center",
          borderWidth: 1,
          borderColor: "#E5E7EB",
        }}
      >
        <Icon size={18} color="#6B7280" />
      </View>
      <Text
        style={{
          flex: 1,
          marginLeft: 12,
          fontFamily: "Inter_500Medium",
          fontSize: 15,
          color: "#111827",
        }}
      >
        {title}
      </Text>
      {type === "link" && (
        <View style={{ flexDirection: "row", alignItems: "center" }}>
          {value && (
            <Text
              style={{
                fontFamily: "Inter_400Regular",
                fontSize: 14,
                color: "#6B7280",
                marginRight: 8,
              }}
            >
              {value}
            </Text>
          )}
          <ChevronRight size={18} color="#D1D5DB" />
        </View>
      )}
      {type === "switch" && (
        <Switch
          value={onValueChange ? value : notifications}
          onValueChange={onValueChange}
          trackColor={{ false: "#E5E7EB", true: "#2563EB" }}
          thumbColor="#FFFFFF"
        />
      )}
    </TouchableOpacity>
  );

  const handleClearCache = () => {
    Alert.alert(
      "Clear Cache",
      "This will remove temporary files to free up space. Your PDFs will not be affected.",
      [
        { text: "Cancel", style: "cancel" },
        {
          text: "Clear",
          onPress: () => {
            Alert.alert("Success", "Cache cleared successfully");
          },
        },
      ],
    );
  };

  const handleRateApp = () => {
    Alert.alert("Rate PDF Reader", "Thank you for using PDF Reader!");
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
          Settings
        </Text>
      </View>

      <ScrollView style={{ flex: 1 }}>
        {/* App Info Card */}
        <View style={{ paddingHorizontal: 20, marginVertical: 12 }}>
          <View
            style={{
              flexDirection: "row",
              backgroundColor: "#F9FAFB",
              borderRadius: 12,
              padding: 16,
              borderWidth: 1,
              borderColor: "#E5E7EB",
            }}
          >
            <View
              style={{
                width: 50,
                height: 50,
                borderRadius: 25,
                backgroundColor: "#EFF6FF",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <FileText size={28} color="#2563EB" />
            </View>
            <View style={{ flex: 1, marginLeft: 16, justifyContent: "center" }}>
              <Text
                style={{
                  fontFamily: "Inter_600SemiBold",
                  fontSize: 16,
                  color: "#111827",
                }}
              >
                PDF Reader
              </Text>
              <Text
                style={{
                  fontFamily: "Inter_400Regular",
                  fontSize: 13,
                  color: "#6B7280",
                }}
              >
                Manage your PDF documents
              </Text>
            </View>
          </View>
        </View>

        {/* Preferences */}
        <View style={{ paddingHorizontal: 20, marginTop: 12 }}>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 14,
              color: "#6B7280",
              marginBottom: 8,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Preferences
          </Text>
          <SettingItem
            icon={Bell}
            title="Notifications"
            type="switch"
            value={notifications}
            onValueChange={setNotifications}
          />
          <SettingItem
            icon={Smartphone}
            title="Dark Mode"
            type="switch"
            value={darkMode}
            onValueChange={setDarkMode}
          />
        </View>

        {/* Storage */}
        <View style={{ paddingHorizontal: 20, marginTop: 32 }}>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 14,
              color: "#6B7280",
              marginBottom: 8,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            Storage
          </Text>
          <SettingItem
            icon={Trash2}
            title="Clear Cache"
            onPress={handleClearCache}
          />
        </View>

        {/* About & Support */}
        <View style={{ paddingHorizontal: 20, marginTop: 32 }}>
          <Text
            style={{
              fontFamily: "Inter_600SemiBold",
              fontSize: 14,
              color: "#6B7280",
              marginBottom: 8,
              textTransform: "uppercase",
              letterSpacing: 0.5,
            }}
          >
            About & Support
          </Text>
          <SettingItem
            icon={Star}
            title="Rate the App"
            onPress={handleRateApp}
          />
          <SettingItem icon={HelpCircle} title="Help & Support" />
          <SettingItem icon={Info} title="About PDF Reader" value="v1.0.0" />
        </View>

        <View
          style={{
            paddingHorizontal: 20,
            marginTop: 32,
            paddingBottom: insets.bottom + 40,
          }}
        >
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              color: "#9CA3AF",
              textAlign: "center",
            }}
          >
            PDF Reader App v1.0.0
          </Text>
          <Text
            style={{
              fontFamily: "Inter_400Regular",
              fontSize: 12,
              color: "#9CA3AF",
              textAlign: "center",
              marginTop: 4,
            }}
          >
            Local Build
          </Text>
        </View>
      </ScrollView>
    </View>
  );
}
