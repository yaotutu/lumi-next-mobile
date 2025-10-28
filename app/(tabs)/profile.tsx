import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Pressable,
  ScrollView,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { useAuth } from '@/contexts/auth-context';

interface MenuItem {
  id: string;
  title: string;
  icon: keyof typeof Ionicons.glyphMap;
  iconColor: string;
  iconBg: string;
  onPress: () => void;
}

export default function ProfileScreen() {
  const router = useRouter();
  const { user, isLoading, logout: authLogout } = useAuth();

  // 退出登录
  const handleLogout = () => {
    Alert.alert('退出登录', '确定要退出登录吗?', [
      { text: '取消', style: 'cancel' },
      {
        text: '确定',
        style: 'destructive',
        onPress: async () => {
          await authLogout();
          router.replace('/login');
        },
      },
    ]);
  };

  // 菜单项配置
  const menuItems: MenuItem[] = [
    {
      id: 'history',
      title: 'Creation History',
      icon: 'reload-circle',
      iconColor: '#2196F3',
      iconBg: '#E3F2FD',
      onPress: () => Alert.alert('提示', '创作历史功能开发中...'),
    },
    {
      id: 'favorites',
      title: 'My Favorites',
      icon: 'heart',
      iconColor: '#2196F3',
      iconBg: '#E3F2FD',
      onPress: () => Alert.alert('提示', '我的收藏功能开发中...'),
    },
    {
      id: 'tasks',
      title: 'My Print Tasks',
      icon: 'print',
      iconColor: '#2196F3',
      iconBg: '#E3F2FD',
      onPress: () => Alert.alert('提示', '打印任务功能开发中...'),
    },
    {
      id: 'devices',
      title: 'My Devices',
      icon: 'desktop',
      iconColor: '#2196F3',
      iconBg: '#E3F2FD',
      onPress: () => Alert.alert('提示', '我的设备功能开发中...'),
    },
    {
      id: 'security',
      title: 'Account Security',
      icon: 'lock-closed',
      iconColor: '#2196F3',
      iconBg: '#E3F2FD',
      onPress: () => Alert.alert('提示', '账户安全功能开发中...'),
    },
    {
      id: 'support',
      title: 'Help & Support',
      icon: 'help-circle',
      iconColor: '#2196F3',
      iconBg: '#E3F2FD',
      onPress: () => Alert.alert('提示', '帮助与支持功能开发中...'),
    },
  ];

  // 如果未登录,显示未登录状态
  if (isLoading) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>加载中...</Text>
        </View>
      </SafeAreaView>
    );
  }

  // 未登录状态 - 显示登录提示
  if (!user) {
    return (
      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

        {/* 顶部导航栏 */}
        <View style={styles.header}>
          <View style={styles.backButton} />
          <Text style={styles.headerTitle}>User Center</Text>
          <View style={styles.backButton} />
        </View>

        <View style={styles.unLoginContainer}>
          <View style={styles.unLoginIconContainer}>
            <Ionicons name="person-circle-outline" size={80} color="#BDBDBD" />
          </View>
          <Text style={styles.unLoginTitle}>未登录</Text>
          <Text style={styles.unLoginSubtitle}>登录后可查看个人信息和管理内容</Text>

          <Pressable
            style={styles.unLoginButton}
            onPress={() => router.push('/login')}>
            <Text style={styles.unLoginButtonText}>立即登录</Text>
          </Pressable>
        </View>
      </SafeAreaView>
    );
  }

  // 生成用户ID (简化版,实际应该从后端获取)
  const userId = user ? `3D-${user.id.slice(0, 3).toUpperCase()}-${user.id.slice(3, 6)}` : '';

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />

      {/* 顶部导航栏 */}
      <View style={styles.header}>
        <Pressable style={styles.backButton} onPress={() => router.back()}>
          <Ionicons name="arrow-back" size={24} color="#000000" />
        </Pressable>
        <Text style={styles.headerTitle}>User Center</Text>
        <View style={styles.backButton} />
      </View>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}>
        {/* 用户信息卡片 */}
        <View style={styles.userCard}>
          <Text style={styles.userName}>{user?.name || 'Anonymous User'}</Text>
          <Text style={styles.userId}>ID: {userId}</Text>
        </View>

        {/* 统计卡片 */}
        <View style={styles.statsCard}>
          <View style={styles.statItem}>
            <Text style={styles.statValue}>128</Text>
            <Text style={styles.statLabel}>Creations</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>256</Text>
            <Text style={styles.statLabel}>Favorites</Text>
          </View>
          <View style={styles.statDivider} />
          <View style={styles.statItem}>
            <Text style={styles.statValue}>3</Text>
            <Text style={styles.statLabel}>Tasks</Text>
          </View>
        </View>

        {/* 菜单列表 */}
        <View style={styles.menuSection}>
          {menuItems.slice(0, 4).map((item) => (
            <Pressable
              key={item.id}
              style={styles.menuItem}
              onPress={item.onPress}
              android_ripple={{ color: '#F5F5F5' }}>
              <View style={styles.menuLeft}>
                <View style={[styles.menuIconContainer, { backgroundColor: item.iconBg }]}>
                  <Ionicons name={item.icon} size={24} color={item.iconColor} />
                </View>
                <Text style={styles.menuTitle}>{item.title}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9E9E9E" />
            </Pressable>
          ))}
        </View>

        {/* 账户与帮助 */}
        <View style={styles.menuSection}>
          {menuItems.slice(4).map((item) => (
            <Pressable
              key={item.id}
              style={styles.menuItem}
              onPress={item.onPress}
              android_ripple={{ color: '#F5F5F5' }}>
              <View style={styles.menuLeft}>
                <View style={[styles.menuIconContainer, { backgroundColor: item.iconBg }]}>
                  <Ionicons name={item.icon} size={24} color={item.iconColor} />
                </View>
                <Text style={styles.menuTitle}>{item.title}</Text>
              </View>
              <Ionicons name="chevron-forward" size={20} color="#9E9E9E" />
            </Pressable>
          ))}
        </View>

        {/* 退出登录按钮 */}
        <Pressable style={styles.logoutButton} onPress={handleLogout}>
          <Text style={styles.logoutButtonText}>Log Out</Text>
        </Pressable>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 16,
    fontSize: 16,
    color: '#757575',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 20,
    paddingVertical: 16,
    backgroundColor: '#FFFFFF',
    borderBottomWidth: 1,
    borderBottomColor: '#E0E0E0',
  },
  backButton: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#000000',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  userCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 32,
    alignItems: 'center',
    marginBottom: 16,
  },
  userName: {
    fontSize: 28,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  userId: {
    fontSize: 16,
    color: '#2196F3',
    fontWeight: '500',
  },
  statsCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 24,
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
    marginBottom: 24,
  },
  statItem: {
    flex: 1,
    alignItems: 'center',
  },
  statValue: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 4,
  },
  statLabel: {
    fontSize: 14,
    color: '#2196F3',
    fontWeight: '500',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: '#E0E0E0',
  },
  menuSection: {
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    marginBottom: 16,
    overflow: 'hidden',
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#F5F5F5',
  },
  menuLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  menuIconContainer: {
    width: 48,
    height: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  menuTitle: {
    fontSize: 16,
    fontWeight: '500',
    color: '#000000',
    flex: 1,
  },
  logoutButton: {
    backgroundColor: '#F44336',
    borderRadius: 16,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  logoutButtonDisabled: {
    opacity: 0.5,
  },
  logoutButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  unLoginContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 40,
  },
  unLoginIconContainer: {
    marginBottom: 24,
  },
  unLoginTitle: {
    fontSize: 24,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  unLoginSubtitle: {
    fontSize: 16,
    color: '#757575',
    textAlign: 'center',
    marginBottom: 32,
    lineHeight: 24,
  },
  unLoginButton: {
    backgroundColor: '#2196F3',
    borderRadius: 12,
    paddingVertical: 16,
    paddingHorizontal: 48,
    minWidth: 200,
    alignItems: 'center',
  },
  unLoginButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#FFFFFF',
  },
});
