import React, { useEffect, useState } from 'react';
import Toast from 'react-native-toast-message';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Newspaper, ExternalLink } from 'lucide-react-native';
import { useUserStore } from '@/store/userStore';
import { NEWS_FEED_URL, RSS_TO_JSON_API, BLOG_URL, NEWS_CATEGORY_COLORS } from '../../config';

type Article = {
  title: string;
  link: string;
  pubDate: string;
  categories: string[];
  description: string;
};

export default function NewsScreen() {
  const { addXP } = useUserStore();
  const [articles, setArticles] = useState<Article[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Usando rss2json.io para converter o feed RSS para JSON
    fetch(RSS_TO_JSON_API + NEWS_FEED_URL)
      .then(res => res.json())
      .then(data => {
        setArticles(data.items || []);
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  const handleBlogClick = (title: string, url?: string) => {
    addXP(10);
    if (url) {
      Linking.openURL(url);
    } else {
      Toast.show({
        type: 'success',
        text1: 'XP Gained!',
        text2: `+10 XP for reading: ${title}`,
        position: 'bottom',
      });
    }
  };

  const handleOpenURL = async (url: string) => {
    // Verifica se a URL pode ser aberta
    const supported = await Linking.canOpenURL(url);

    if (supported) {
      await Linking.openURL(url);
    } else {
      console.error('Could not open the URL: ' + url);
      Toast.show({
        type: 'error',
        text1: 'Error',
        text2: 'Could not open: ' + url,
        position: 'bottom',
      });
    }
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#8b5cf6', '#7c3aed']}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <Newspaper size={24} color="white" />
          <Text style={styles.headerTitle}>News</Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.content} showsVerticalScrollIndicator={false}>


        {/* Recent Articles */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Articles</Text>
          <View style={styles.blogList}>
            {loading ? (
              <ActivityIndicator size="large" color="#8b5cf6" />
            ) : (
              articles.slice(0, 5).map((item, idx) => {
                // Escolhe cor por categoria
                const category = item.categories[0]?.toUpperCase() || 'NEWS';
                const color = NEWS_CATEGORY_COLORS[category] || NEWS_CATEGORY_COLORS.DEFAULT;
                return (
                  <TouchableOpacity
                    key={item.link}
                    style={[styles.blogCard, { borderLeftColor: color }]}
                    onPress={() => handleBlogClick(item.title, item.link)}
                  >
                    <View style={styles.blogHeader}>
                      <Text style={styles.blogDate}>
                        {new Date(item.pubDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </Text>
                      <View style={[styles.categoryBadge, { backgroundColor: color + '20' }]}>
                        <Text style={[styles.categoryText, { color }]}>{category}</Text>
                      </View>
                    </View>
                    <Text style={styles.blogTitle}>{item.title}</Text>
                    <Text style={styles.blogDescription}>
                      {item.description.replace(/<[^>]+>/g, '').slice(0, 100)}...
                    </Text>
                  </TouchableOpacity>
                );
              })
            )}
          </View>
        </View>

        {/* CTA Section */}
        <LinearGradient
          colors={['#8b5cf6', '#7c3aed']}
          style={styles.ctaSection}
        >
          <Text style={styles.ctaTitle}>Visit MMORPG.blog</Text>
          <Text style={styles.ctaDescription}>
            Guides, reviews and news about the MMORPG world
          </Text>
          <TouchableOpacity
            style={styles.ctaButton}
            onPress={() => {
              const levelUpInfo = addXP(5);
              // Note: Level up rewards handled in home screen, not here
              Alert.alert('XP Gained!', '+5 XP for visiting the blog!',
                [
                  {
                    text: 'Cancel',
                    onPress: () => console.log('Redirect cancelled'),
                    style: 'cancel',
                  },
                  {
                    text: 'Go to blog',
                    // O redirecionamento acontece SOMENTE após o usuário clicar em 'Continuar'
                    onPress: () => handleOpenURL(BLOG_URL),
                  },
                ],
                { cancelable: false }
              );
            }}
          >
            <Text style={styles.ctaButtonText}>Visit Blog</Text>
            <ExternalLink size={16} color="#8b5cf6" style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        </LinearGradient>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 24,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 24,
    borderBottomRightRadius: 24,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    color: 'white',
    marginLeft: 12,
  },
  content: {
    flex: 1,
    padding: 24,
  },
  featuredSection: {
    marginBottom: 32,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#1f2937',
    marginBottom: 16,
  },
  featuredCard: {
    borderRadius: 16,
    overflow: 'hidden',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 5,
  },
  featuredGradient: {
    padding: 24,
  },
  featuredTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 12,
  },
  featuredDescription: {
    fontSize: 16,
    color: 'rgba(255, 255, 255, 0.9)',
    lineHeight: 24,
    marginBottom: 16,
  },
  featuredFooter: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  featuredDate: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.8)',
  },
  section: {
    marginBottom: 32,
  },
  blogList: {
    gap: 16,
  },
  blogCard: {
    backgroundColor: 'white',
    padding: 20,
    borderRadius: 12,
    borderLeftWidth: 4,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  blogHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  blogDate: {
    fontSize: 12,
    color: '#9ca3af',
  },
  categoryBadge: {
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  categoryText: {
    fontSize: 10,
    fontWeight: '600',
    textTransform: 'uppercase',
  },
  blogTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#1f2937',
    marginBottom: 8,
    lineHeight: 24,
  },
  blogDescription: {
    fontSize: 14,
    color: '#6b7280',
    lineHeight: 20,
  },
  ctaSection: {
    padding: 24,
    borderRadius: 16,
    alignItems: 'center',
    marginBottom: 24,
  },
  ctaTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    color: 'white',
    marginBottom: 8,
  },
  ctaDescription: {
    fontSize: 14,
    color: 'rgba(255, 255, 255, 0.9)',
    textAlign: 'center',
    marginBottom: 16,
  },
  ctaButton: {
    backgroundColor: 'white',
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
  },
  ctaButtonText: {
    fontSize: 16,
    fontWeight: '600',
    color: '#8b5cf6',
  },
});