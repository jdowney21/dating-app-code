import React from 'react';
import 'react-native-gesture-handler';
import { Platform, View, useWindowDimensions, StyleSheet } from 'react-native';
import { shadow } from './src/theme/shadows';
import { NavigationContainer } from '@react-navigation/native';
import { createBottomTabNavigator } from '@react-navigation/bottom-tabs';
import { Ionicons } from '@expo/vector-icons';

import HomeScreen from './src/screens/HomeScreen';
import DiscoverScreen from './src/screens/DiscoverScreen';
import ChatScreen from './src/screens/ChatScreen';
import CoachScreen from './src/screens/CoachScreen';
import ConversationScreen from './src/screens/ConversationScreen';
import LessonDetailScreen from './src/screens/LessonDetailScreen';
import ProfileScreen from './src/screens/ProfileScreen';
import ReadinessAssessmentScreen from './src/screens/ReadinessAssessmentScreen';
import GrowthDashboardScreen from './src/screens/GrowthDashboardScreen';
import RelationshipPreferencesScreen from './src/screens/RelationshipPreferencesScreen';
import ConsentSettingsScreen from './src/screens/ConsentSettingsScreen';
import InsightsPreviewScreen from './src/screens/InsightsPreviewScreen';
import { colors } from './src/theme/colors';
import { createStackNavigator } from '@react-navigation/stack';

const Tab = createBottomTabNavigator();
const ChatStack = createStackNavigator();
const CoachStack = createStackNavigator();

const MAX_APP_WIDTH = 430;

type IoniconName = React.ComponentProps<typeof Ionicons>['name'];

const TAB_ICONS: Record<string, { active: IoniconName; inactive: IoniconName }> = {
  Home:     { active: 'play-circle',         inactive: 'play-circle-outline' },
  Discover: { active: 'compass',             inactive: 'compass-outline' },
  Chat:     { active: 'chatbubbles',         inactive: 'chatbubbles-outline' },
  Coach:    { active: 'sparkles',            inactive: 'sparkles-outline' },
  Profile:  { active: 'person-circle',       inactive: 'person-circle-outline' },
};

function ChatNavigator() {
  return (
    <ChatStack.Navigator screenOptions={{ headerShown: false }}>
      <ChatStack.Screen name="ChatList" component={ChatScreen} />
      <ChatStack.Screen name="Conversation" component={ConversationScreen} />
    </ChatStack.Navigator>
  );
}

function CoachNavigator() {
  return (
    <CoachStack.Navigator screenOptions={{ headerShown: false }}>
      <CoachStack.Screen name="CoachMain" component={CoachScreen} />
      <CoachStack.Screen name="LessonDetail" component={LessonDetailScreen} />
      {/* Relationship readiness: reachable only when the backend flags are on. */}
      <CoachStack.Screen name="GrowthDashboard" component={GrowthDashboardScreen} />
      <CoachStack.Screen name="ReadinessAssessment" component={ReadinessAssessmentScreen} />
      <CoachStack.Screen name="RelationshipPreferences" component={RelationshipPreferencesScreen} />
      <CoachStack.Screen name="ConsentSettings" component={ConsentSettingsScreen} />
      <CoachStack.Screen name="InsightsPreview" component={InsightsPreviewScreen} />
    </CoachStack.Navigator>
  );
}

export default function App() {
  const { width, height } = useWindowDimensions();
  const isWeb = Platform.OS === 'web';
  const appWidth = isWeb ? Math.min(width, MAX_APP_WIDTH) : width;
  const showShadow = isWeb && appWidth < width;

  return (
    <View style={[styles.root, isWeb && styles.webRoot]}>
      <View style={[styles.appContainer, { width: appWidth, height }, showShadow && styles.webShadow]}>
        <NavigationContainer>
          <Tab.Navigator
            initialRouteName="Home"
            screenOptions={({ route }) => ({
              headerShown: false,
              tabBarActiveTintColor: colors.primary,
              tabBarInactiveTintColor: colors.textSecondary,
              tabBarStyle: styles.tabBar,
              tabBarLabelStyle: styles.tabLabel,
              tabBarIcon: ({ focused, color, size }) => {
                const icons = TAB_ICONS[route.name];
                return (
                  <Ionicons
                    name={focused ? icons.active : icons.inactive}
                    size={size ?? 24}
                    color={color}
                  />
                );
              },
            })}
          >
            <Tab.Screen name="Home"     component={HomeScreen}      options={{ tabBarLabel: 'Home' }} />
            <Tab.Screen name="Discover" component={DiscoverScreen}  options={{ tabBarLabel: 'Discover' }} />
            <Tab.Screen name="Chat"     component={ChatNavigator}   options={{ tabBarLabel: 'Chat' }} />
            <Tab.Screen name="Coach"    component={CoachNavigator}  options={{ tabBarLabel: 'Coach' }} />
            <Tab.Screen name="Profile"  component={ProfileScreen}   options={{ tabBarLabel: 'Profile' }} />
          </Tab.Navigator>
        </NavigationContainer>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: colors.background },
  webRoot: { backgroundColor: '#111', alignItems: 'center', justifyContent: 'center' },
  appContainer: { overflow: 'hidden', backgroundColor: colors.background },
  webShadow: {
    ...shadow(0.6, 40, 0),
  },
  tabBar: {
    backgroundColor: colors.white,
    borderTopColor: colors.border,
    borderTopWidth: 1,
    paddingBottom: 4,
    height: 60,
  },
  tabLabel: { fontSize: 10, marginBottom: 2 },
});
