import React, { useState, useEffect } from "react";
import { StyleSheet, View, Text, AppState, Appearance } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs";
import { createNativeStackNavigator } from "@react-navigation/native-stack";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { KeyboardProvider } from "react-native-keyboard-controller";
import { SafeAreaProvider } from "react-native-safe-area-context";
import { StatusBar } from "expo-status-bar";
import { Feather } from "@expo/vector-icons";

import SplashScreen from "./screens/SplashScreen";
import GiveSkillScreen from "./screens/GiveSkillScreen";
import GetSkillScreen from "./screens/GetSkillScreen";
import ChatsScreen from "./screens/ChatsScreen";
import ChatRoomScreen from "./screens/ChatRoomScreen";
import ReportUserScreen from "./screens/ReportUserScreen";
import AdminScreen from "./screens/AdminScreen";
import AdminInbox from "./screens/AdminInbox";
import SearchScreen from "./screens/SearchScreen";
import ProfileScreen from "./screens/ProfileScreen";
import UpgradeScreen from "./screens/UpgradeScreen";
import TermsScreen from "./screens/TermsScreen";
import AuthScreen from "./screens/AuthScreen";
import MatchPopupScreen from "./screens/MatchPopupScreen";
import BoostScreen from "./screens/BoostScreen";
import RateUserScreen from "./screens/RateUserScreen";
import ThemeScreen from "./screens/ThemeScreen";
import BlockedUsersScreen from "./screens/BlockedUsersScreen";
import ExploreScreen from "./screens/ExploreScreen";
import VerifyIDScreen from "./screens/VerifyIDScreen";
import KillScreen from "./screens/KillScreen";
import MaintenanceScreen from "./screens/MaintenanceScreen";
import { ErrorBoundary } from "./components/ErrorBoundary";
import { isBanned } from "./firebase/reportService";
import { auth } from "./firebase/firebaseConfig";
import { useTheme } from "./hooks/useTheme";
import { Colors } from "./constants/theme";
import { ThemeProvider } from "./context/themeContext";
import { registerForPushToken } from "./notifications/registerForPushToken";
import * as Notifications from "expo-notifications";
import { navigationRef } from "./navigation/RootNavigation";
import { setOnline, setOffline } from "./firebase/activityService";
import { getSystemSettings } from "./firebase/settingsService";

const Tab = createBottomTabNavigator();
const Stack = createNativeStackNavigator();

function AdminStackNavigator() {
  const { theme } = useTheme();
  return (
    <Stack.Navigator
      screenOptions={{
        headerShown: false,
        cardStyle: { backgroundColor: theme.backgroundRoot },
      }}
    >
      <Stack.Screen name="AdminMain" component={AdminScreen} />
      <Stack.Screen name="AdminInbox" component={AdminInbox} />
    </Stack.Navigator>
  );
}

function Tabs({ loggedIn }: { loggedIn: boolean }) {
  const { theme } = useTheme();

  return (
    <Tab.Navigator
      screenOptions={({ route }) => ({
        headerShown: false,
        tabBarActiveTintColor: theme.tabIconSelected,
        tabBarInactiveTintColor: theme.tabIconDefault,
        tabBarStyle: {
          backgroundColor: theme.backgroundRoot,
          borderTopWidth: 1,
          borderTopColor: theme.borderLight,
          paddingTop: 8,
          paddingBottom: 8,
          height: 65,
        },
        tabBarLabelStyle: {
          fontSize: 12,
          fontWeight: "600",
        },
        tabBarIcon: ({ color, size }) => {
          let iconName: keyof typeof Feather.glyphMap = "gift";
          if (route.name === "Give") iconName = "gift";
          else if (route.name === "Get") iconName = "download";
          else if (route.name === "Circle") iconName = "message-circle";
          else if (route.name === "Explore") iconName = "compass";
          else if (route.name === "Search") iconName = "search";
          else if (route.name === "Profile") iconName = "user";
          else if (route.name === "Boost") iconName = "zap";
          else if (route.name === "Upgrade") iconName = "star";
          else if (route.name === "Verify") iconName = "shield-check";
          else if (route.name === "Admin") iconName = "shield";
          return <Feather name={iconName} size={size} color={color} />;
        },
      })}
    >
      <Tab.Screen name="Give" component={GiveSkillScreen} />
      <Tab.Screen name="Get" component={GetSkillScreen} />
      <Tab.Screen name="Circle" component={ChatsScreen} />
      <Tab.Screen name="Explore" component={ExploreScreen} />
      <Tab.Screen name="Search" component={SearchScreen} />
      <Tab.Screen name="Profile" component={ProfileScreen} />
      <Tab.Screen name="Verify" component={VerifyIDScreen} />
      <Tab.Screen name="Boost" component={BoostScreen} />
      <Tab.Screen name="Upgrade" component={UpgradeScreen} />
      {loggedIn && auth.currentUser?.email === "shawaizamir67@gmail.com" && (
        <Tab.Screen name="Admin" component={AdminStackNavigator} />
      )}
    </Tab.Navigator>
  );
}

function RootStack() {
  const [loading, setLoading] = useState(true);
  const [termsAccepted, setTermsAccepted] = useState(false);
  const [loggedIn, setLoggedIn] = useState(false);
  const [banned, setBanned] = useState(false);
  const [systemSettings, setSystemSettings] = useState<any>(null);

  useEffect(() => {
    const timer = setTimeout(() => setLoading(false), 2200);
    return () => clearTimeout(timer);
  }, []);

  useEffect(() => {
    const checkSystemSettings = async () => {
      try {
        const settings = await getSystemSettings();
        setSystemSettings(settings);
      } catch (error) {
        console.warn("Failed to fetch system settings:", error);
      }
    };
    checkSystemSettings();
  }, []);

  useEffect(() => {
    const subscription = AppState.addEventListener("change", (state) => {
      if (state === "active") {
        setOnline();
      } else {
        setOffline();
      }
    });

    return () => subscription.remove();
  }, []);

  useEffect(() => {
    const notificationReceivedListener = Notifications.addNotificationReceivedListener(
      (notification) => {
        console.log("Notification received:", notification);
      }
    );

    const notificationResponseListener = Notifications.addNotificationResponseReceivedListener(
      (response) => {
        console.log("User tapped notification:", response);
        const data = response.notification.request.content.data;

        if (data.type === "match" && navigationRef.current) {
          navigationRef.current?.navigate("MatchPopup", {
            matchUser: {
              id: data.userId,
              name: data.userName,
              photoUrl: data.photoUrl,
            },
          });
        }
      }
    );

    return () => {
      Notifications.removeNotificationSubscription(notificationReceivedListener);
      Notifications.removeNotificationSubscription(notificationResponseListener);
    };
  }, []);

  useEffect(() => {
    const checkBan = async () => {
      if (auth.currentUser) {
        const isBannedUser = await isBanned(auth.currentUser.uid);
        if (isBannedUser) {
          setBanned(true);
          setLoggedIn(false);
        }
      }
    };
    checkBan();
  }, [loggedIn]);

  if (loading) {
    return (
      <SafeAreaProvider>
        <SplashScreen />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  if (!termsAccepted) {
    return (
      <SafeAreaProvider>
        <TermsScreen accept={() => setTermsAccepted(true)} />
        <StatusBar style="dark" />
      </SafeAreaProvider>
    );
  }

  if (banned) {
    return (
      <SafeAreaProvider>
        <View style={{ flex: 1, justifyContent: "center", alignItems: "center", backgroundColor: "#fff" }}>
          <Text style={{ fontSize: 20, fontWeight: "700", color: "#d32f2f", textAlign: "center", paddingHorizontal: 20 }}>
            Your account has been suspended
          </Text>
          <Text style={{ fontSize: 14, color: "#666", marginTop: 12, textAlign: "center", paddingHorizontal: 20 }}>
            Please contact support for more information
          </Text>
        </View>
        <StatusBar style="dark" />
      </SafeAreaProvider>
    );
  }

  if (systemSettings?.killSwitch) {
    return (
      <SafeAreaProvider>
        <KillScreen />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  if (systemSettings?.maintenanceMode) {
    return (
      <SafeAreaProvider>
        <MaintenanceScreen />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  if (!loggedIn) {
    return (
      <SafeAreaProvider>
        <AuthScreen
          onLogin={async () => {
            await registerForPushToken();
            await setOnline();
            setLoggedIn(true);
          }}
        />
        <StatusBar style="light" />
      </SafeAreaProvider>
    );
  }

  return (
    <ThemeProvider>
      <NavigationContainer ref={navigationRef}>
        <StatusBar style="dark" />
        <Stack.Navigator screenOptions={{ headerShown: false }}>
          <Stack.Screen name="Tabs" component={() => <Tabs loggedIn={loggedIn} />} />
          <Stack.Screen name="ChatRoom" component={ChatRoomScreen} />
          <Stack.Screen name="ReportUser" component={ReportUserScreen} />
          <Stack.Screen name="RateUser" component={RateUserScreen} />
          <Stack.Screen name="Theme" component={ThemeScreen} />
          <Stack.Screen name="BlockedUsers" component={BlockedUsersScreen} />
          <Stack.Screen name="VerifyID" component={VerifyIDScreen} />
          <Stack.Screen name="MatchPopup" component={MatchPopupScreen} options={{ cardStyle: { backgroundColor: "transparent" } }} />
        </Stack.Navigator>
      </NavigationContainer>
    </ThemeProvider>
  );
}

export default function App() {
  return (
    <ErrorBoundary>
      <SafeAreaProvider>
        <GestureHandlerRootView style={styles.root}>
          <KeyboardProvider>
            <RootStack />
          </KeyboardProvider>
        </GestureHandlerRootView>
      </SafeAreaProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
});
