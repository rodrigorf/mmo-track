import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Newspaper, ExternalLink } from 'lucide-react-native';
import { useUserStore } from '@/store/userStore';

export default function NoticiasScreen() {
  const { addXP } = useUserStore();

  const handleBlogClick = (title: string) => {
    const levelUpInfo = addXP(10);
    // Note: Level up rewards handled in home screen, not here
    Alert.alert('XP Gained!', `+10 XP for reading: ${title}`);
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
        {/* Featured Article */}
        <View style={styles.featuredSection}>
          <Text style={styles.sectionTitle}>Featured</Text>
          <TouchableOpacity
            style={styles.featuredCard}
            onPress={() => handleBlogClick('The 10 Best MMORPGs of 2025')}
          >
            <LinearGradient
              colors={['#8b5cf6', '#7c3aed']}
              style={styles.featuredGradient}
            >
              <Text style={styles.featuredTitle}>The 10 Best MMORPGs of 2025</Text>
              <Text style={styles.featuredDescription}>
                Discover which MMOs are dominating this year and why you should play them...
              </Text>
              <View style={styles.featuredFooter}>
                <Text style={styles.featuredDate}>Jan 15, 2025</Text>
                <ExternalLink size={16} color="white" />
              </View>
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Recent Articles */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Recent Articles</Text>
          <View style={styles.blogList}>
            <TouchableOpacity
              style={[styles.blogCard, { borderLeftColor: '#10b981' }]}
              onPress={() => handleBlogClick('Complete Guide: How to Choose Your Class')}
            >
              <View style={styles.blogHeader}>
                <Text style={styles.blogDate}>Jan 14, 2025</Text>
                <View style={[styles.categoryBadge, { backgroundColor: '#10b981' + '20' }]}>
                  <Text style={[styles.categoryText, { color: '#10b981' }]}>Guide</Text>
                </View>
              </View>
              <Text style={styles.blogTitle}>Complete Guide: How to Choose Your Class</Text>
              <Text style={styles.blogDescription}>
                Essential tips for choosing the perfect class for your playstyle...
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.blogCard, { borderLeftColor: '#3b82f6' }]}
              onPress={() => handleBlogClick('Review: Final Fantasy XIV Dawntrail')}
            >
              <View style={styles.blogHeader}>
                <Text style={styles.blogDate}>Jan 13, 2025</Text>
                <View style={[styles.categoryBadge, { backgroundColor: '#3b82f6' + '20' }]}>
                  <Text style={[styles.categoryText, { color: '#3b82f6' }]}>Review</Text>
                </View>
              </View>
              <Text style={styles.blogTitle}>Review: Final Fantasy XIV Dawntrail</Text>
              <Text style={styles.blogDescription}>
                Our complete review of the new expansion that's revolutionizing the game...
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.blogCard, { borderLeftColor: '#f59e0b' }]}
              onPress={() => handleBlogClick('News: Lost Ark Season 2')}
            >
              <View style={styles.blogHeader}>
                <Text style={styles.blogDate}>Jan 12, 2025</Text>
                <View style={[styles.categoryBadge, { backgroundColor: '#f59e0b' + '20' }]}>
                  <Text style={[styles.categoryText, { color: '#f59e0b' }]}>News</Text>
                </View>
              </View>
              <Text style={styles.blogTitle}>News: Lost Ark Season 2</Text>
              <Text style={styles.blogDescription}>
                Everything about the new season that promises major gameplay changes...
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.blogCard, { borderLeftColor: '#ef4444' }]}
              onPress={() => handleBlogClick('Review: New World Aeternum')}
            >
              <View style={styles.blogHeader}>
                <Text style={styles.blogDate}>Jan 11, 2025</Text>
                <View style={[styles.categoryBadge, { backgroundColor: '#ef4444' + '20' }]}>
                  <Text style={[styles.categoryText, { color: '#ef4444' }]}>Review</Text>
                </View>
              </View>
              <Text style={styles.blogTitle}>Review: New World Aeternum</Text>
              <Text style={styles.blogDescription}>
                Our complete evaluation of Amazon's renewed MMO version...
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.blogCard, { borderLeftColor: '#8b5cf6' }]}
              onPress={() => handleBlogClick('Tips: Maximizing XP in Guild Wars 2')}
            >
              <View style={styles.blogHeader}>
                <Text style={styles.blogDate}>Jan 10, 2025</Text>
                <View style={[styles.categoryBadge, { backgroundColor: '#8b5cf6' + '20' }]}>
                  <Text style={[styles.categoryText, { color: '#8b5cf6' }]}>Tips</Text>
                </View>
              </View>
              <Text style={styles.blogTitle}>Tips: Maximizing XP in Guild Wars 2</Text>
              <Text style={styles.blogDescription}>
                Efficient strategies to accelerate your progress in the game...
              </Text>
            </TouchableOpacity>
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
              Alert.alert('XP Gained!', '+5 XP for visiting the blog!');
            }}
          >
            <Text style={styles.ctaButtonText}>Visit Full Blog</Text>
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