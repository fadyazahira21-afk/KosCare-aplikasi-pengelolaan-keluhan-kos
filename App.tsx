import 'react-native-gesture-handler';
import React from 'react';
import { ActivityIndicator, Platform, View } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createStackNavigator } from '@react-navigation/stack';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Ionicons } from '@expo/vector-icons';
import {
  useFonts, PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold,
  PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
} from '@expo-google-fonts/plus-jakarta-sans';
 
import { AuthProvider, useAuth } from './context/AuthContext';
import { ToastProvider } from './components/Toast';
import { C, F, IconName, shadow } from './theme';
 
import LoginScreen from './screens/LoginScreen';
import BerandaPenghuni from './screens/BerandaPenghuni';
import FormKeluhan from './screens/FormKeluhan';
import KonfirmasiScreen from './screens/KonfirmasiScreen';
import RiwayatScreen from './screens/RiwayatScreen';
import DetailScreen from './screens/DetailScreen';
import JadwalPenghuni from './screens/JadwalPenghuni';
import ProfilScreen from './screens/ProfilScreen';
import BerandaPemilik from './screens/BerandaPemilik';
import KelolaKeluhan from './screens/KelolaKeluhan';
import JadwalPerbaikan from './screens/JadwalPerbaikan';
import KelolaPenghuni from './screens/KelolaPenghuni';
 
const Tab = createBottomTabNavigator();
const Stack = createStackNavigator();
 
const ICONS: Record<string, [IconName, IconName]> = {
  Beranda: ['home', 'home-outline'],
  Riwayat: ['time', 'time-outline'],
  Keluhan: ['clipboard', 'clipboard-outline'],
  Jadwal: ['calendar', 'calendar-outline'],
  Penghuni: ['people', 'people-outline'],
  Profil: ['person', 'person-outline'],
};
 
const tabOptions = ({ route }: any) => ({
  headerShown: false,
  tabBarActiveTintColor: C.deep,
  tabBarInactiveTintColor: '#8FA19E',
  tabBarLabelStyle: { fontFamily: F.semi, fontSize: 11, marginTop: 2 },
  tabBarStyle: {
    height: Platform.OS === 'ios' ? 88 : 68, paddingTop: 8, paddingBottom: Platform.OS === 'ios' ? 28 : 10,
    backgroundColor: C.white, borderTopWidth: 0, borderTopLeftRadius: 26, borderTopRightRadius: 26, ...shadow,
  },
  tabBarIcon: ({ focused, color, size }: any) => (
    <Ionicons name={ICONS[route.name][focused ? 0 : 1]} size={size} color={focused ? C.brandDark : color} />
  ),
});
 
function TabsPenghuni() {
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Beranda" component={BerandaPenghuni} />
      <Tab.Screen name="Riwayat" component={RiwayatScreen} />
      <Tab.Screen name="Jadwal" component={JadwalPenghuni} />
      <Tab.Screen name="Profil" component={ProfilScreen} />
    </Tab.Navigator>
  );
}
 
function TabsPemilik() {
  return (
    <Tab.Navigator screenOptions={tabOptions}>
      <Tab.Screen name="Beranda" component={BerandaPemilik} />
      <Tab.Screen name="Keluhan" component={KelolaKeluhan} />
      <Tab.Screen name="Jadwal" component={JadwalPerbaikan} />
      <Tab.Screen name="Penghuni" component={KelolaPenghuni} />
      <Tab.Screen name="Profil" component={ProfilScreen} />
    </Tab.Navigator>
  );
}
 
const Memuat = () => (
  <View style={{ flex: 1, backgroundColor: C.deep, alignItems: 'center', justifyContent: 'center' }}>
    <ActivityIndicator size="large" color="#5EE0CB" />
  </View>
);
 
function Root() {
  const { ready, session, profile } = useAuth();
  if (!ready || (session && !profile)) return <Memuat />;
 
  return (
    <Stack.Navigator
      screenOptions={{
        headerStyle: { backgroundColor: C.deep, elevation: 0, shadowOpacity: 0, borderBottomWidth: 0 },
        headerTintColor: '#fff',
        headerTitleStyle: { fontFamily: F.bold, fontSize: 16 },
        headerBackTitleVisible: false,
        cardStyle: { backgroundColor: C.bg },
      } as any}
    >
      {!profile ? (
        <Stack.Screen name="Login" component={LoginScreen} options={{ headerShown: false }} />
      ) : (
        <>
          <Stack.Screen name="Tabs" component={profile.role === 'pemilik' ? TabsPemilik : TabsPenghuni} options={{ headerShown: false }} />
          <Stack.Screen name="FormKeluhan" component={FormKeluhan} options={{ title: 'Buat laporan' }} />
          <Stack.Screen name="Konfirmasi" component={KonfirmasiScreen} options={{ headerShown: false, gestureEnabled: false }} />
          <Stack.Screen name="Detail" component={DetailScreen} options={{ title: 'Detail laporan' }} />
        </>
      )}
    </Stack.Navigator>
  );
}
 
export default function App() {
  const [fontsLoaded] = useFonts({
    PlusJakartaSans_500Medium, PlusJakartaSans_600SemiBold,
    PlusJakartaSans_700Bold, PlusJakartaSans_800ExtraBold,
  });
  if (!fontsLoaded) return <Memuat />;
 
  return (
    <SafeAreaProvider>
      <AuthProvider>
        <ToastProvider>
          <NavigationContainer>
            <StatusBar style="light" />
            <Root />
          </NavigationContainer>
        </ToastProvider>
      </AuthProvider>
    </SafeAreaProvider>
  );
}
