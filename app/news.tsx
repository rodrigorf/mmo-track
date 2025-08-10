import React, { useEffect, useState } from 'react';
import Toast from 'react-native-toast-message';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  Alert,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useUserStore } from '@/store/userStore';
import { NEWS_FEED_URL, RSS_TO_JSON_API, BLOG_URL, NEWS_CATEGORY_COLORS, xpRewards, dailyLimits } from '../config';
import { canBlogClick, incrementBlogClick } from '../utils/dailyLimits';
// Para testes: import { clearAllDailyLimits, debugGetStoredData } from '../utils/dailyLimits';
import newsStyles from '../styles/newsStyles';
import TabNavigation from '../components/TabNavigation';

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

  const handleBlogClick = async (title: string, url?: string) => {
    // Verifica se o usuário pode clicar no blog hoje
    const canClick = await canBlogClick();
    
    if (!canClick) {
      Toast.show({
        type: 'warning',
        text1: 'Daily Limit Reached',
        text2: `You've reached the daily limit of ${dailyLimits.BLOG_CLICKS} blog clicks. Try again tomorrow!`,
        position: 'bottom',
      });
      return;
    }

    // Adiciona XP e incrementa o contador
    addXP(xpRewards.BLOG_CLICK);
    await incrementBlogClick();
    
    // Sempre mostra o Alert informativo, sem botão de cancelamento
    Alert.alert(
      'XP Gained!', 
      `+${xpRewards.BLOG_CLICK} XP for reading: ${title}`,
      [
        {
          text: 'Go to article',
          onPress: () => {
            if (url) {
              handleOpenURL(url);
            } else {
              handleOpenURL(BLOG_URL);
            }
          },
        },
      ],
      { cancelable: false }
    );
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
    <View style={newsStyles.container}>
      {/* Header */}
      <LinearGradient
        colors={['#8b5cf6', '#7c3aed']}
        style={newsStyles.header}
      >
        <View style={newsStyles.headerContent}>
          <MaterialCommunityIcons name="newspaper" size={24} color="white" />
          <Text style={newsStyles.headerTitle}>News</Text>
        </View>
      </LinearGradient>

      <ScrollView style={newsStyles.content} showsVerticalScrollIndicator={false}>


        {/* Recent Articles */}
        <View style={newsStyles.section}>
          <Text style={newsStyles.sectionTitle}>Recent Articles</Text>
          <View style={newsStyles.blogList}>
            {loading ? (
              <ActivityIndicator size="large" color="#8b5cf6" />
            ) : (
              articles.slice(0, 5).map((item) => {
                // Escolhe cor por categoria
                const category = item.categories[0]?.toUpperCase() || 'NEWS';
                const color = NEWS_CATEGORY_COLORS[category] || NEWS_CATEGORY_COLORS.DEFAULT;
                return (
                  <TouchableOpacity
                    key={item.link}
                    style={[newsStyles.blogCard, { borderLeftColor: color }]}
                    onPress={() => handleBlogClick(item.title, item.link)}
                  >
                    <View style={newsStyles.blogHeader}>
                      <Text style={newsStyles.blogDate}>
                        {new Date(item.pubDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </Text>
                      <View style={[newsStyles.categoryBadge, { backgroundColor: color + '20' }]}>
                        <Text style={[newsStyles.categoryText, { color }]}>{category}</Text>
                      </View>
                    </View>
                    <Text style={newsStyles.blogTitle}>{item.title}</Text>
                    <Text style={newsStyles.blogDescription}>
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
          style={newsStyles.ctaSection}
        >
          <Text style={newsStyles.ctaTitle}>Visit MMORPG.blog</Text>
          <Text style={newsStyles.ctaDescription}>
            Guides, reviews and news about the MMORPG world
          </Text>
          <TouchableOpacity
            style={newsStyles.ctaButton}
            onPress={async () => {
              // Verifica se o usuário pode clicar no blog hoje
              const canClick = await canBlogClick();
              
              if (!canClick) {
                Toast.show({
                  type: 'warning',
                  text1: 'Daily Limit Reached',
                  text2: `You've reached the daily limit of ${dailyLimits.BLOG_CLICKS} blog clicks. Try again tomorrow!`,
                  position: 'bottom',
                });
                return;
              }

              // Adiciona XP e incrementa o contador
              addXP(xpRewards.BLOG_CLICK);
              await incrementBlogClick();
              
              Alert.alert(
                'XP Gained!', 
                `+${xpRewards.BLOG_CLICK} XP for visiting the blog!`,
                [
                  {
                    text: 'Go to blog',
                    onPress: () => handleOpenURL(BLOG_URL),
                  },
                ],
                { cancelable: false }
              );
            }}
          >
            <Text style={newsStyles.ctaButtonText}>Visit Blog</Text>
            <Feather name="external-link" size={16} color="#8b5cf6" style={{ marginLeft: 8 }} />
          </TouchableOpacity>
        </LinearGradient>
      </ScrollView>
      <TabNavigation />
    </View>
  );
}