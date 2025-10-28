import React, { useState } from 'react';
import { View, Text, StyleSheet, Pressable, ActivityIndicator } from 'react-native';
import { Image } from 'expo-image';
import { Ionicons } from '@expo/vector-icons';

export interface ModelCardProps {
  id: string;
  title: string;
  creator: string;
  likes: number;
  imageUrl: string;
  onPress?: () => void;
  onLike?: () => void;
  onBookmark?: () => void;
}

export function ModelCard({
  title,
  creator,
  likes,
  imageUrl,
  onPress,
  onLike,
  onBookmark,
}: ModelCardProps) {
  const [isLoading, setIsLoading] = useState(true);
  const [hasError, setHasError] = useState(false);

  return (
    <Pressable style={styles.container} onPress={onPress}>
      <View style={styles.imageContainer}>
        {isLoading && (
          <View style={styles.loadingContainer}>
            <ActivityIndicator size="small" color="#2196F3" />
          </View>
        )}
        {hasError && (
          <View style={styles.errorContainer}>
            <Ionicons name="image-outline" size={40} color="#BDBDBD" />
            <Text style={styles.errorText}>加载失败</Text>
          </View>
        )}
        <Image
          source={{ uri: imageUrl }}
          style={styles.image}
          contentFit="cover"
          transition={200}
          onLoadStart={() => setIsLoading(true)}
          onLoad={() => {
            setIsLoading(false);
            setHasError(false);
          }}
          onError={() => {
            setIsLoading(false);
            setHasError(true);
          }}
        />
      </View>

      <View style={styles.content}>
        <Text style={styles.title} numberOfLines={1}>
          {title}
        </Text>
        <Text style={styles.creator} numberOfLines={1}>
          by {creator}
        </Text>

        <View style={styles.actions}>
          <Pressable style={styles.likeButton} onPress={onLike}>
            <Ionicons name="heart" size={18} color="#FF5252" />
            <Text style={styles.likeCount}>{formatCount(likes)}</Text>
          </Pressable>

          <Pressable style={styles.bookmarkButton} onPress={onBookmark}>
            <Ionicons name="bookmark-outline" size={20} color="#2196F3" />
          </Pressable>
        </View>
      </View>
    </Pressable>
  );
}

function formatCount(count: number): string {
  if (count >= 1000) {
    return `${(count / 1000).toFixed(1)}k`;
  }
  return count.toString();
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    overflow: 'hidden',
    marginBottom: 16,
  },
  imageContainer: {
    width: '100%',
    aspectRatio: 1,
    backgroundColor: '#F5F5F5',
    position: 'relative',
  },
  image: {
    width: '100%',
    height: '100%',
  },
  loadingContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    zIndex: 1,
  },
  errorContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
    backgroundColor: '#F5F5F5',
    zIndex: 1,
  },
  errorText: {
    fontSize: 12,
    color: '#9E9E9E',
    marginTop: 8,
  },
  content: {
    padding: 12,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    color: '#000000',
    marginBottom: 4,
  },
  creator: {
    fontSize: 14,
    color: '#2196F3',
    marginBottom: 12,
  },
  actions: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  likeButton: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  likeCount: {
    fontSize: 14,
    color: '#757575',
    fontWeight: '500',
  },
  bookmarkButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#E3F2FD',
    alignItems: 'center',
    justifyContent: 'center',
  },
});
