import { Redirect } from 'expo-router';

export default function Index() {
  // 使用 Redirect 组件直接重定向到 discover 页面
  return <Redirect href="/(tabs)/explore" />;
}
