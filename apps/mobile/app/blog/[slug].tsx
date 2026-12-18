import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { useLocalSearchParams } from 'expo-router';

import Colors from '@/constants/Colors';
import {
  type BlogPost,
  blogCategoryLabel,
  fetchPostBySlug,
  stripHtmlToParagraphs,
} from '@/lib/api';

export default function BlogDetailScreen() {
  const { slug } = useLocalSearchParams<{ slug: string }>();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    if (!slug) return;
    void fetchPostBySlug(slug).then((data) => {
      if (!active) return;
      setPost(data);
      setLoading(false);
    });
    return () => {
      active = false;
    };
  }, [slug]);

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color={Colors.brand.primary} />
      </View>
    );
  }

  if (!post) {
    return (
      <View style={styles.center}>
        <Text style={styles.emptyText}>Không tìm thấy bài viết.</Text>
      </View>
    );
  }

  const paragraphs = stripHtmlToParagraphs(post.content);

  return (
    <ScrollView
      style={styles.container}
      contentContainerStyle={styles.content}
      showsVerticalScrollIndicator={false}
    >
      {post.cover_image ? (
        <Image
          source={{ uri: post.cover_image }}
          style={styles.cover}
          resizeMode="cover"
        />
      ) : null}

      <View style={styles.body}>
        <Text style={styles.eyebrow}>{blogCategoryLabel(post.category)}</Text>
        <Text style={styles.title}>{post.title}</Text>
        {post.excerpt ? (
          <Text style={styles.excerpt}>{post.excerpt}</Text>
        ) : null}

        <View style={styles.divider} />

        <View style={styles.articleBody}>
          {paragraphs.map((paragraph, index) => (
            <Text key={index} style={styles.paragraph}>
              {paragraph}
            </Text>
          ))}
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: Colors.brand.paper,
  },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: Colors.brand.paper,
  },
  emptyText: {
    fontSize: 15,
    color: Colors.brand.muted,
  },
  content: {
    paddingBottom: 36,
  },
  cover: {
    width: '100%',
    height: 240,
    backgroundColor: Colors.brand.warm,
  },
  body: {
    padding: 18,
    gap: 10,
  },
  eyebrow: {
    fontSize: 11,
    fontWeight: '700',
    textTransform: 'uppercase',
    letterSpacing: 1,
    color: Colors.brand.accent,
  },
  title: {
    fontSize: 23,
    fontWeight: '700',
    color: Colors.brand.ink,
    lineHeight: 30,
  },
  excerpt: {
    fontSize: 15,
    color: Colors.brand.muted,
    lineHeight: 22,
  },
  divider: {
    height: 1,
    backgroundColor: Colors.brand.border,
    marginVertical: 6,
  },
  articleBody: {
    gap: 12,
  },
  paragraph: {
    fontSize: 15,
    color: Colors.brand.ink,
    lineHeight: 24,
  },
});
