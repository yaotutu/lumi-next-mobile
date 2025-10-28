import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  StyleSheet,
  Pressable,
  SafeAreaView,
  StatusBar,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useRouter } from 'expo-router';
import { api, isErrorResponse } from '@/services/api';
import { useAuth } from '@/contexts/auth-context';

export default function LoginScreen() {
  const router = useRouter();
  const { login, isAuthenticated, isLoading: authLoading } = useAuth();
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const [isLoadingSendCode, setIsLoadingSendCode] = useState(false);
  const [isLoadingLogin, setIsLoadingLogin] = useState(false);
  const [codeSent, setCodeSent] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [currentEmail, setCurrentEmail] = useState(''); // 记录发送验证码时的邮箱

  // 如果已经登录，跳转回之前的页面或主页
  useEffect(() => {
    if (!authLoading && isAuthenticated) {
      // 检查是否可以返回(从其他页面跳转过来的)
      if (router.canGoBack()) {
        router.back();
      } else {
        router.replace('/(tabs)/explore');
      }
    }
  }, [isAuthenticated, authLoading]);

  // 倒计时
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    }
  }, [countdown]);

  // 发送验证码
  const handleSendCode = async () => {
    if (!email || !email.includes('@')) {
      Alert.alert('错误', '请输入有效的邮箱地址');
      return;
    }

    setIsLoadingSendCode(true);
    try {
      const response = await api.sendCode({ email });

      if (isErrorResponse(response)) {
        Alert.alert('发送失败', response.error);
      } else {
        setCodeSent(true);
        setCurrentEmail(email); // 记录当前发送验证码的邮箱
        setCountdown(60); // 开始60秒倒计时
        Alert.alert(
          '验证码已发送',
          __DEV__
            ? '开发环境验证码为: 0000\n验证码60秒内有效'
            : '请查收邮箱中的验证码\n验证码60秒内有效'
        );
      }
    } catch (error) {
      Alert.alert('错误', '网络错误,请稍后重试');
    } finally {
      setIsLoadingSendCode(false);
    }
  };

  // 监听邮箱变化,如果邮箱改变则重置验证码状态
  const handleEmailChange = (newEmail: string) => {
    setEmail(newEmail);
    // 如果邮箱改变了,重置验证码状态
    if (newEmail !== currentEmail) {
      setCodeSent(false);
      setCode('');
    }
  };

  // 登录
  const handleLogin = async () => {
    // 检查是否已发送验证码
    if (!codeSent) {
      Alert.alert('提示', '请先点击"获取验证码"按钮');
      return;
    }

    // 检查邮箱是否改变
    if (email !== currentEmail) {
      Alert.alert('提示', '邮箱已更改,请重新获取验证码');
      return;
    }

    if (!email || !email.includes('@')) {
      Alert.alert('错误', '请输入有效的邮箱地址');
      return;
    }

    if (!code || code.length !== 4) {
      Alert.alert('错误', '请输入4位验证码');
      return;
    }

    setIsLoadingLogin(true);
    try {
      const success = await login(email, code);

      if (success) {
        // 登录成功,重置状态
        setCodeSent(false);
        setCurrentEmail('');
        setCountdown(0);
        // 跳转回之前的页面或profile页面
        if (router.canGoBack()) {
          router.back();
        } else {
          router.replace('/(tabs)/profile');
        }
      } else {
        Alert.alert('登录失败', '验证码错误或已过期,请重新获取验证码');
        // 登录失败,重置验证码状态
        setCodeSent(false);
        setCode('');
      }
    } catch (error) {
      Alert.alert('错误', '网络错误,请稍后重试');
    } finally {
      setIsLoadingLogin(false);
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#F5F5F5" />
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}>
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled">
          {/* Logo 区域 */}
          <View style={styles.logoContainer}>
            <View style={styles.logoCircle}>
              <Ionicons name="cube-outline" size={48} color="#2196F3" />
            </View>
          </View>

          {/* 标题区域 */}
          <View style={styles.headerContainer}>
            <Text style={styles.title}>Welcome Back</Text>
            <Text style={styles.subtitle}>Log in to manage your 3D prints.</Text>
          </View>

          {/* 表单区域 */}
          <View style={styles.formContainer}>
            {/* 邮箱输入 */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Email Address</Text>
              <View style={styles.emailInputContainer}>
                <View style={styles.emailInputWrapper}>
                  <Ionicons name="mail-outline" size={20} color="#9E9E9E" style={styles.inputIcon} />
                  <TextInput
                    style={styles.emailInput}
                    placeholder="Enter your email"
                    placeholderTextColor="#9E9E9E"
                    value={email}
                    onChangeText={handleEmailChange}
                    keyboardType="email-address"
                    autoCapitalize="none"
                    editable={!isLoadingSendCode && !isLoadingLogin}
                  />
                </View>
                <Pressable
                  style={[
                    styles.codeButton,
                    (isLoadingSendCode || !email || countdown > 0) && styles.codeButtonDisabled,
                  ]}
                  onPress={handleSendCode}
                  disabled={isLoadingSendCode || !email || isLoadingLogin || countdown > 0}>
                  {isLoadingSendCode ? (
                    <ActivityIndicator size="small" color="#2196F3" />
                  ) : countdown > 0 ? (
                    <Text style={styles.codeButtonText}>{countdown}s</Text>
                  ) : (
                    <Text style={styles.codeButtonText}>
                      {codeSent ? 'Resend Code' : 'Get Code'}
                    </Text>
                  )}
                </Pressable>
              </View>
            </View>

            {/* 验证码输入 */}
            <View style={styles.inputGroup}>
              <Text style={styles.label}>Verification Code</Text>
              <View style={styles.inputContainer}>
                <Ionicons name="key-outline" size={20} color="#9E9E9E" style={styles.inputIcon} />
                <TextInput
                  style={styles.input}
                  placeholder="0000"
                  placeholderTextColor="#9E9E9E"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="number-pad"
                  maxLength={4}
                  editable={!isLoadingLogin}
                />
              </View>
            </View>

            {/* 登录按钮 */}
            <Pressable
              style={[
                styles.loginButton,
                (!email || !code || !codeSent || isLoadingLogin) && styles.loginButtonDisabled,
              ]}
              onPress={handleLogin}
              disabled={!email || !code || !codeSent || isLoadingLogin}>
              {isLoadingLogin ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <Text style={styles.loginButtonText}>Log In</Text>
              )}
            </Pressable>

            {/* 注册链接 */}
            <View style={styles.signupContainer}>
              <Text style={styles.signupText}>Don't have an account? </Text>
              <Pressable onPress={() => Alert.alert('提示', '注册功能开发中...')}>
                <Text style={styles.signupLink}>Sign Up</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#F5F5F5',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 40,
  },
  logoCircle: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerContainer: {
    alignItems: 'center',
    marginBottom: 48,
  },
  title: {
    fontSize: 32,
    fontWeight: '700',
    color: '#000000',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: '#757575',
  },
  formContainer: {
    width: '100%',
  },
  inputGroup: {
    marginBottom: 24,
  },
  label: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 12,
  },
  emailInputContainer: {
    flexDirection: 'row',
    gap: 8,
  },
  emailInputWrapper: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  emailInput: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
    marginLeft: 8,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    borderWidth: 1,
    borderColor: '#E0E0E0',
  },
  inputIcon: {
    marginRight: 8,
  },
  input: {
    flex: 1,
    fontSize: 16,
    color: '#000000',
  },
  codeButton: {
    backgroundColor: '#E3F2FD',
    borderRadius: 12,
    paddingHorizontal: 16,
    paddingVertical: 16,
    justifyContent: 'center',
    alignItems: 'center',
    minWidth: 140,
  },
  codeButtonDisabled: {
    opacity: 0.5,
  },
  codeButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#2196F3',
  },
  loginButton: {
    backgroundColor: '#2196F3',
    borderRadius: 12,
    paddingVertical: 18,
    alignItems: 'center',
    marginTop: 8,
  },
  loginButtonDisabled: {
    opacity: 0.5,
  },
  loginButtonText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 24,
  },
  signupText: {
    fontSize: 15,
    color: '#757575',
  },
  signupLink: {
    fontSize: 15,
    fontWeight: '600',
    color: '#2196F3',
  },
});
