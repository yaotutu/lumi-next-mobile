import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  SafeAreaView,
  StatusBar,
  RefreshControl,
  ActivityIndicator,
  Alert,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { ModelCard } from '@/components/model-card';
import { SearchBar } from '@/components/search-bar';
import { api, isErrorResponse } from '@/services/api';
import type { GalleryModel } from '@/types/api';

export default function DiscoverScreen() {
  const [searchQuery, setSearchQuery] = useState('');
  const [models, setModels] = useState<GalleryModel[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [isLoadingMore, setIsLoadingMore] = useState(false);
  const [hasMore, setHasMore] = useState(true);
  const [sortBy, setSortBy] = useState<'latest' | 'popular'>('latest');

  // 初始加载
  useEffect(() => {
    loadModels();
  }, [sortBy]);

  // 加载模型列表
  const loadModels = async (refresh: boolean = false) => {
    if (refresh) {
      setIsRefreshing(true);
    } else {
      setIsLoading(true);
    }

    try {
      const response = await api.getModels({
        sortBy,
        limit: 20,
        offset: 0,
      });

      if (isErrorResponse(response)) {
        Alert.alert('错误', response.error);
        setModels([]);
      } else {
        console.log('API Response:', {
          total: response.data.total,
          hasMore: response.data.hasMore,
          modelsCount: response.data.models.length,
          firstModel: response.data.models[0],
        });
        setModels(response.data.models);
        setHasMore(response.data.hasMore);
      }
    } catch (error) {
      Alert.alert('错误', '加载模型失败');
      setModels([]);
    } finally {
      setIsLoading(false);
      setIsRefreshing(false);
    }
  };

  // 加载更多
  const loadMore = async () => {
    if (isLoadingMore || !hasMore) return;

    setIsLoadingMore(true);
    try {
      const response = await api.getModels({
        sortBy,
        limit: 20,
        offset: models.length,
      });

      if (isErrorResponse(response)) {
        Alert.alert('错误', response.error);
      } else {
        setModels([...models, ...response.data.models]);
        setHasMore(response.data.hasMore);
      }
    } catch (error) {
      Alert.alert('错误', '加载更多失败');
    } finally {
      setIsLoadingMore(false);
    }
  };

  // 下拉刷新
  const handleRefresh = () => {
    loadModels(true);
  };

  // 点赞
  const handleLike = (modelId: string) => {
    console.log('Liked:', modelId);
    // TODO: 实现点赞功能
  };

  // 收藏
  const handleBookmark = (modelId: string) => {
    console.log('Bookmarked:', modelId);
    // TODO: 实现收藏功能
  };

  // 点击卡片
  const handlePress = (modelId: string) => {
    console.log('Pressed:', modelId);
    // TODO: 跳转到模型详情页
  };

  const renderHeader = () => (
    <View style={styles.header}>
      <Pressable style={styles.headerButton}>
        <Ionicons name="menu" size={24} color="#000000" />
      </Pressable>
      <Text style={styles.headerTitle}>Discover</Text>
      <Pressable style={styles.headerButton}>
        <Ionicons name="notifications-outline" size={24} color="#000000" />
      </Pressable>
    </View>
  );

  const renderItem = ({ item }: { item: GalleryModel }) => {
    // 打印调试信息
    console.log('Model item:', {
      id: item.id,
      name: item.name,
      previewImageUrl: item.previewImageUrl,
    });

    return (
      <View style={styles.cardWrapper}>
        <ModelCard
          id={item.id}
          title={item.name}
          creator={item.creatorName || 'Anonymous'}
          likes={item.likeCount}
          imageUrl={
            item.previewImageUrl ||
            'https://images.unsplash.com/photo-1620121692029-d088224ddc74?w=400'
          }
          onPress={() => handlePress(item.id)}
          onLike={() => handleLike(item.id)}
          onBookmark={() => handleBookmark(item.id)}
        />
      </View>
    );
  };

  const renderEmpty = () => {
    if (isLoading) {
      return null;
    }

    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="cube-outline" size={64} color="#BDBDBD" />
        <Text style={styles.emptyText}>暂无模型</Text>
        <Text style={styles.emptySubtext}>下拉刷新试试</Text>
      </View>
    );
  };

  const renderFooter = () => {
    if (!isLoadingMore) return null;

    return (
      <View style={styles.footerLoader}>
        <ActivityIndicator size="small" color="#2196F3" />
        <Text style={styles.footerText}>加载中...</Text>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" backgroundColor="#FFFFFF" />
      {renderHeader()}

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#2196F3" />
          <Text style={styles.loadingText}>加载中...</Text>
        </View>
      ) : (
        <FlatList
          data={models}
          renderItem={renderItem}
          keyExtractor={(item) => item.id}
          numColumns={2}
          columnWrapperStyle={styles.row}
          contentContainerStyle={styles.listContent}
          ListHeaderComponent={
            <SearchBar
              value={searchQuery}
              onChangeText={setSearchQuery}
              placeholder="Search for models..."
            />
          }
          ListEmptyComponent={renderEmpty}
          ListFooterComponent={renderFooter}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={handleRefresh}
              colors={['#2196F3']}
              tintColor="#2196F3"
            />
          }
          onEndReached={loadMore}
          onEndReachedThreshold={0.5}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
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
    borderBottomColor: '#F0F0F0',
  },
  headerButton: {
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
  listContent: {
    paddingHorizontal: 12,
    paddingBottom: 20,
  },
  row: {
    justifyContent: 'space-between',
    paddingHorizontal: 8,
  },
  cardWrapper: {
    flex: 1,
    maxWidth: '48%',
  },
  emptyContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 80,
  },
  emptyText: {
    fontSize: 18,
    fontWeight: '600',
    color: '#757575',
    marginTop: 16,
  },
  emptySubtext: {
    fontSize: 14,
    color: '#9E9E9E',
    marginTop: 8,
  },
  footerLoader: {
    paddingVertical: 20,
    alignItems: 'center',
  },
  footerText: {
    marginTop: 8,
    fontSize: 14,
    color: '#757575',
  },
});
