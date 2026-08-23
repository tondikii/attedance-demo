/**
 * Root navigator (2B.1 redesign).
 * Auth-gated: Login stack when no session, bottom tabs + stack when session.
 * Tab bar: Beranda, Riwayat, Ajukan, Notifikasi, Profil (≤5 items, skill rule).
 */

import { ActivityIndicator, View } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { Ionicons } from "@expo/vector-icons";

import { colors, font, shadow } from "../theme";
import type { MainTabParamList, RootStackParamList } from "./types";
import { navigationRef } from "./rootNavigation";
import { AuthProvider, useAuth } from "./AuthContext";

import LoginScreen from "../screens/Login";
import AcceptInviteScreen from "../screens/AcceptInvite";
import ForgotPasswordScreen from "../screens/ForgotPassword";
import ResetPasswordScreen from "../screens/ResetPassword";
import HomeScreen from "../screens/Home";
import HistoryScreen from "../screens/History";
import HistoryDetailScreen from "../screens/HistoryDetail";
import RequestScreen from "../screens/Request";
import NotificationsScreen from "../screens/Notifications";
import ProfileScreen from "../screens/Profile";
import LeaveFormScreen from "../screens/LeaveForm";
import CorrectionFormScreen from "../screens/CorrectionForm";
import HelpScreen from "../screens/Help";

const Stack = createNativeStackNavigator<RootStackParamList>();
const Tab = createBottomTabNavigator<MainTabParamList>();

const TAB_ICONS: Record<keyof MainTabParamList, { active: keyof typeof Ionicons.glyphMap; inactive: keyof typeof Ionicons.glyphMap }> = {
  HomeTab: { active: "home", inactive: "home-outline" },
  HistoryTab: { active: "time", inactive: "time-outline" },
  RequestTab: { active: "add-circle", inactive: "add-circle-outline" },
  NotificationsTab: { active: "notifications", inactive: "notifications-outline" },
  ProfileTab: { active: "person", inactive: "person-outline" },
};

function MainTabs() {
  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: colors.primary,
        tabBarInactiveTintColor: colors.mutedForeground,
        tabBarStyle: {
          backgroundColor: colors.surface,
          borderTopColor: colors.border,
          borderTopWidth: 1,
          height: 62,
          paddingBottom: 8,
          paddingTop: 6,
          ...shadow.tabBar,
        },
        tabBarLabelStyle: {
          fontSize: font.sizes.xs,
          fontWeight: font.weights.semibold,
        },
        tabBarIcon: ({ focused, color, size }) => {
          const icons = TAB_ICONS[route.name as keyof MainTabParamList];
          return <Ionicons name={focused ? icons.active : icons.inactive} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="HomeTab" component={HomeScreen} options={{ tabBarLabel: "Beranda" }} />
      <Tab.Screen name="HistoryTab" component={HistoryScreen} options={{ tabBarLabel: "Riwayat" }} />
      <Tab.Screen name="RequestTab" component={RequestScreen} options={{ tabBarLabel: "Ajukan" }} />
      <Tab.Screen name="NotificationsTab" component={NotificationsScreen} options={{ tabBarLabel: "Notifikasi" }} />
      <Tab.Screen name="ProfileTab" component={ProfileScreen} options={{ tabBarLabel: "Profil" }} />
    </Tab.Navigator>
  );
}

function AppNavigator() {
  const { ready, authed } = useAuth();

  if (!ready) {
    return (
      <View style={{ flex: 1, alignItems: "center", justifyContent: "center", backgroundColor: colors.background }}>
        <ActivityIndicator color={colors.primary} size="large" />
      </View>
    );
  }

  return (
    <NavigationContainer ref={navigationRef}>
      <Stack.Navigator
        initialRouteName={authed ? "MainTabs" : "Login"}
        screenOptions={{
          headerStyle: { backgroundColor: colors.surface },
          headerTintColor: colors.foreground,
          headerTitleStyle: { fontWeight: font.weights.bold },
          headerShadowVisible: false,
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        {authed ? (
          <>
            <Stack.Screen name="MainTabs" component={MainTabs} options={{ headerShown: false }} />
            <Stack.Screen name="LeaveForm" component={LeaveFormScreen} options={{ title: "Ajukan Izin / Sakit" }} />
            <Stack.Screen name="CorrectionForm" component={CorrectionFormScreen} options={{ title: "Ajukan Koreksi" }} />
            <Stack.Screen name="HistoryDetail" component={HistoryDetailScreen} options={{ title: "Detail Kehadiran" }} />
            <Stack.Screen name="Help" component={HelpScreen} options={{ title: "Panduan & FAQ" }} />
          </>
        ) : (
          <>
            <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
            <Stack.Screen name="AcceptInvite" component={AcceptInviteScreen} options={{ title: "Terima Undangan" }} />
            <Stack.Screen name="ForgotPassword" component={ForgotPasswordScreen} options={{ title: "Lupa Password" }} />
            <Stack.Screen name="ResetPassword" component={ResetPasswordScreen} options={{ title: "Reset Password" }} />
          </>
        )}
      </Stack.Navigator>
    </NavigationContainer>
  );
}

export default function RootNavigator() {
  return (
    <AuthProvider>
      <AppNavigator />
    </AuthProvider>
  );
}
