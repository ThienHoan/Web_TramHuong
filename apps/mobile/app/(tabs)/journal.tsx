import { useCallback, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Image,
  Pressable,
  RefreshControl,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { Link } from 'expo-router';

import Colors from '@/constants/Colors';
import {
  BLOG_CATEGORIES,
  type BlogPost,
  blogCategoryLabel,
  fetchPosts,
} from '@/lib/api';

export default function JournalScreen() {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [category, setCategory] = useState('');
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadPosts = useCallback(
    async (opts?: { silent?: boolean }) => {
      if (!opts?.silent) setLoading(true);
      try {
        const list = await fetchPosts({
          category: category || undefined,
          search: search.trim() || undefined,
          limit: 20,
        });
        setPosts(list);
      } catch {
        setPosts([]);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [category, search],
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadPosts();
    }, 250);
    return () => clearTimeout(timer);
  }, [loadPosts]);

  return (
    <View style={styles.container}>
      <View style={styles.headerBox}>
        <TextInput
          value={search}
          onChangeText={setSearch}
          placeholder="Tìm bài viết về trầm hương…"
          placeholderTextColor={Colors.brand.muted}
          clearButtonMode="while-editing"
          style={styles.searchInput}
        />
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.topicsRow}
        >
          {BLOG_CATEGORIES.map((topic) => {
            const active = category === topic.id;
            return (
              <Pressable
                key={topic.id || 'all'}
                onPress={() => setCategory(topic.id)}
                style={[styles.chip, active && styles.chipActive]}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {topic.label}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      {loading && posts.length === 0 ? (
        <View style={styles.center}>
          <ActivityIndicator size="large" color={Colors.brand.primary} />
        </View>
      ) : (
        <FlatList
          data={posts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={() => {
                setRefreshing(true);
                void loadPosts({ silent: true });
              }}
              tintColor={Colors.brand.primary}
            />
          }
          ListEmptyComponent={
            <View style={styles.center}>
              <Text style={styles.emptyText}>
                Chưa có bài viết phù hợp trong mục này.
              </Text>
            </View>
          }
          renderItem={({ item }) => (
            <Link
              href={{ pathname: '/blog/[slug]', params: { slug: item.slug } }}
              asChild
            >
              <Pressable style={styles.card}>
                {item.cover_image ? (
                  <Image
                    source={{ uri: item.cover_image }}
                    style={styles.cover}
                    resizeMode="cover"
                  />
                ) : null}
                <View style={styles.cardBody}>
                  <Text style={styles.categoryLabel}>
                    {blogCategoryLabel(item.category)}
                  </Text>
                  <Text style={styles.title} numberOfLines={2}>
                    {item.title}
                  </Text>
                  {item.excerpt ? (
                    <Text style={styles.excerpt} numberOfLines={2}>
                      {item.excerpt}
                    </Text>
                  ) : null}
                </View>
              </Pressable>
            </Link>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.brand.paper,
  },
  headerBox: {
    paddingTop: 10,
    paddingBottom: 6,
    borderBottomWidth: 1,
    borderBottomColor: Colors.brand.border,
  },
  searchInput: {
    height: 44,
    marginHorizontal: 16,
    backgroundColor: Colors.brand.card,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: Colors.brand.ink,
  },
  topicsRow: {
    paddingHorizontal: 16,
    paddingTop: 10,
    paddingBottom: 6,
    gap: 8,
  },
  chip: {
    height: 36,
    justifyContent: 'center',
    paddingHorizontal: 14,
    borderRadius: 999,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    backgroundColor: Colors.brand.card,
  },
  chipActive: {
    backgroundColor: Colors.brand.primary,
    borderColor: Colors.brand.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: '500',
    color: Colors.brand.ink,
  },
  chipTextActive: {
    color: '#fffdf8',
    fontWeight: '600',
  },
  listContent: {
    padding: 16,
    gap: 14,
    paddingBottom: 28,
  },
  card: {
    backgroundColor: Colors.brand.card,
    borderRadius: 14,
    borderWidth: 1,
    borderColor: Colors.brand.border,
    overflow: 'hidden',
  },
  cover: {
    width: '100%',
    height: 170,
    backgroundColor: Colors.brand.warm,
  },
  cardBody: {
    padding: 14,
    gap: 6,
  },
  categoryLabel: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 0.8,
    color: Colors.brand.accent,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    color: Colors.brand.ink,
    lineHeight: 23,
  },
  excerpt: {
    fontSize: 13,
    color: Colors.brand.muted,
    lineHeight: 19,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
  },
  emptyText: {
    fontSize: 14,
    color: Colors.brand.muted,
    textAlign: 'center',
  },
});
