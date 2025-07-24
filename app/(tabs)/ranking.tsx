import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity, Modal, Image, ActivityIndicator } from 'react-native';
import { Trophy, Gamepad2, ChevronDown } from 'lucide-react-native';
import { useRouter } from 'expo-router';
import { useUserStore } from '../../store/userStore';
import { supabase } from '@/lib/supabase';

const countryFlags: { [key: string]: string } = {
  'US': '🇺🇸',
  'BR': '🇧🇷',
  'JP': '🇯🇵',
  'DE': '🇩🇪',
  'FR': '🇫🇷',
  'UK': '🇬🇧',
  'CA': '🇨🇦',
  'AU': '🇦🇺'
};

const countryNames: { [key: string]: string } = {
  'US': 'United States',
  'BR': 'Brazil',
  'JP': 'Japan',
  'DE': 'Germany',
  'FR': 'France',
  'UK': 'United Kingdom',
  'CA': 'Canada',
  'AU': 'Australia'
};

export default function RankingScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const [sortBy, setSortBy] = useState<'level' | 'games' | 'country'>('level');
  const [filterCountry, setFilterCountry] = useState<string>('all');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchUsers() {
      setLoading(true);
      let query = supabase
        .from('users')
        .select(`
          id,
          tag,
          level,
          country_code,
          user_games(count),
          avatars (
            url
          )
        `);

      if (filterCountry !== 'all') {
        query = query.eq('country_code', filterCountry);
      }

      const { data, error } = await query;
      console.log('Ranking Supabase data:', data);
      console.log('Ranking Supabase error:', error);

      if (error) {
        setUsers([]);
        setLoading(false);
        return;
      }

      // Map user_games count and avatar url
      const mapped = data.map((u: any) => ({
        id: u.id,
        userName: u.tag,
        avatarUrl: u.avatars?.url || null,
        mmorpgLevel: u.level,
        totalGamesAdded: u.user_games?.[0]?.count || 0,
        countryCode: u.country_code,
      }));
      setUsers(mapped);
      setLoading(false);
    }
    fetchUsers();
  }, [filterCountry]);

  // Sorting
  const sortedUsers = useMemo(() => {
    let arr = [...users];
    return arr.sort((a, b) => {
      switch (sortBy) {
        case 'level':
          if (b.mmorpgLevel !== a.mmorpgLevel) return b.mmorpgLevel - a.mmorpgLevel;
          return b.totalGamesAdded - a.totalGamesAdded;
        case 'games':
          if (b.totalGamesAdded !== a.totalGamesAdded) return b.totalGamesAdded - a.totalGamesAdded;
          return b.mmorpgLevel - a.mmorpgLevel;
        case 'country':
          const countryCompare = a.countryCode.localeCompare(b.countryCode);
          if (countryCompare !== 0) return countryCompare;
          return b.mmorpgLevel - a.mmorpgLevel;
        default:
          return 0;
      }
    });
  }, [users, sortBy]);

  // Get unique countries for filter
  const availableCountries = useMemo(() => {
    const countries = [...new Set(users.map(u => u.countryCode).filter(Boolean))];
    return countries.sort();
  }, [users]);

  const handleUserPress = (rankUser: any) => {
    router.push(`/profile/${rankUser.userName}`);
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Trophy size={24} color="#FFD700" />
          <Text style={styles.headerTitle}>MMOTrack Ranking</Text>
        </View>
      </View>

      {/* Filters */}
      <View style={styles.filtersContainer}>
        <View style={styles.sortContainer}>
          <Text style={styles.filterLabel}>Sort by:</Text>
          <View style={styles.sortButtons}>
            <TouchableOpacity
              style={[styles.sortButton, sortBy === 'level' && styles.sortButtonActive]}
              onPress={() => setSortBy('level')}
            >
              <Text style={[styles.sortButtonText, sortBy === 'level' && styles.sortButtonTextActive]}>
                Level
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortButton, sortBy === 'games' && styles.sortButtonActive]}
              onPress={() => setSortBy('games')}
            >
              <Text style={[styles.sortButtonText, sortBy === 'games' && styles.sortButtonTextActive]}>
                Games
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[styles.sortButton, sortBy === 'country' && styles.sortButtonActive]}
              onPress={() => setSortBy('country')}
            >
              <Text style={[styles.sortButtonText, sortBy === 'country' && styles.sortButtonTextActive]}>
                Country
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Country Filter - Dropdown */}
        <View style={styles.countryFilterContainer}>
          <Text style={styles.filterLabel}>Filter by country:</Text>
          <TouchableOpacity
            style={styles.dropdown}
            onPress={() => setShowCountryDropdown(!showCountryDropdown)}
          >
            <Text style={styles.dropdownText}>
              {filterCountry === 'all' ? 'All countries' : countryNames[filterCountry] || filterCountry}
            </Text>
            <ChevronDown 
              size={20} 
              color="#6B7280" 
              style={[styles.dropdownIcon, showCountryDropdown && styles.dropdownIconRotated]} 
            />
          </TouchableOpacity>

          {/* Dropdown Modal */}
          <Modal
            visible={showCountryDropdown}
            transparent={true}
            animationType="fade"
            onRequestClose={() => setShowCountryDropdown(false)}
          >
            <TouchableOpacity
              style={styles.modalOverlay}
              activeOpacity={1}
              onPress={() => setShowCountryDropdown(false)}
            >
              <View style={styles.dropdownModal}>
                <ScrollView style={styles.dropdownList}>
                  <TouchableOpacity
                    style={[styles.dropdownItem, filterCountry === 'all' && styles.dropdownItemSelected]}
                    onPress={() => {
                      setFilterCountry('all');
                      setShowCountryDropdown(false);
                    }}
                  >
                    <Text style={[styles.dropdownItemText, filterCountry === 'all' && styles.dropdownItemTextSelected]}>
                      🌍 All countries
                    </Text>
                  </TouchableOpacity>
                  {availableCountries.map((country) => (
                    <TouchableOpacity
                      key={country}
                      style={[styles.dropdownItem, filterCountry === country && styles.dropdownItemSelected]}
                      onPress={() => {
                        setFilterCountry(country);
                        setShowCountryDropdown(false);
                      }}
                    >
                      <Text style={[styles.dropdownItemText, filterCountry === country && styles.dropdownItemTextSelected]}>
                        {countryFlags[country]} {countryNames[country] || country}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </ScrollView>
              </View>
            </TouchableOpacity>
          </Modal>
        </View>
      </View>

      {/* Ranking List */}
      {loading ? (
        <ActivityIndicator size="large" color="#8B5CF6" style={{ marginTop: 32 }} />
      ) : (
        <ScrollView style={styles.rankingList} showsVerticalScrollIndicator={false}>
          {sortedUsers.map((rankUser, index) => (
            <View
              key={rankUser.id}
              style={styles.rankingItemContainer}
            >
              <TouchableOpacity
                style={[
                  styles.rankingItem,
                  rankUser.id === user?.id && styles.currentUserItem
                ]}
                onPress={() => handleUserPress(rankUser)}
                activeOpacity={0.7}
              >
                <View style={styles.rankingPosition}>
                  <Text style={styles.positionNumber}>#{index + 1}</Text>
                </View>

                {rankUser.avatarUrl ? (
                  <Image
                    source={{ uri: rankUser.avatarUrl }}
                    style={styles.avatar}
                  />
                ) : (
                  <View style={[styles.avatar, { backgroundColor: '#8B5CF6' }]}>
                    <Text style={styles.avatarText}>{rankUser.userName?.charAt(0).toUpperCase() || 'U'}</Text>
                  </View>
                )}

                <View style={styles.userInfo}>
                  <View style={styles.userHeader}>
                    <Text style={[styles.userName, rankUser.id === user?.id && styles.currentUserName]}>
                      {rankUser.userName}
                    </Text>
                    <Text style={styles.countryFlag}>
                      {countryFlags[rankUser.countryCode]}
                    </Text>
                  </View>

                  <View style={styles.userStats}>
                    <View style={styles.statItem}>
                      <Trophy size={14} color="#FFD700" />
                      <Text style={styles.statText}>Level {rankUser.mmorpgLevel}</Text>
                    </View>
                    <View style={styles.statItem}>
                      <Gamepad2 size={14} color="#8B5CF6" />
                      <Text style={styles.statText}>{rankUser.totalGamesAdded} games</Text>
                    </View>
                  </View>
                </View>
              </TouchableOpacity>
            </View>
          ))}
        </ScrollView>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f9fafb',
  },
  header: {
    backgroundColor: '#8b5cf6',
    paddingTop: 60,
    paddingBottom: 20,
    paddingHorizontal: 20,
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
    color: '#FFFFFF',
    marginLeft: 12,
  },
  filtersContainer: {
    backgroundColor: 'white',
    padding: 16,
    marginHorizontal: 16,
    marginTop: 16,
    borderRadius: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  sortContainer: {
    marginBottom: 16,
  },
  filterLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    marginBottom: 8,
  },
  sortButtons: {
    flexDirection: 'row',
    gap: 8,
  },
  sortButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
    backgroundColor: '#f3f4f6',
    borderWidth: 1,
    borderColor: '#d1d5db',
  },
  sortButtonActive: {
    backgroundColor: '#8B5CF6',
    borderColor: '#8B5CF6',
  },
  sortButtonText: {
    fontSize: 14,
    color: '#6b7280',
    fontWeight: '500',
  },
  sortButtonTextActive: {
    color: '#FFFFFF',
  },
  countryFilterContainer: {
    position: 'relative',
  },
  dropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#f9fafb',
    borderWidth: 1,
    borderColor: '#d1d5db',
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  dropdownText: {
    fontSize: 14,
    color: '#1f2937',
    flex: 1,
  },
  dropdownIcon: {
    marginLeft: 8,
  },
  dropdownIconRotated: {
    transform: [{ rotate: '180deg' }],
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  dropdownModal: {
    backgroundColor: 'white',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#d1d5db',
    maxHeight: 300,
    width: '80%',
    maxWidth: 300,
  },
  dropdownList: {
    maxHeight: 280,
  },
  dropdownItem: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  dropdownItemSelected: {
    backgroundColor: '#8B5CF6',
  },
  dropdownItemText: {
    fontSize: 14,
    color: '#1f2937',
  },
  dropdownItemTextSelected: {
    fontWeight: '600',
  },
  rankingList: {
    flex: 1,
    padding: 16,
  },
  rankingItemContainer: {
    marginBottom: 12,
  },
  rankingItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: '#e5e7eb',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  currentUserItem: {
    borderColor: '#8B5CF6',
    backgroundColor: '#f3f4f6',
  },
  rankingPosition: {
    width: 40,
    alignItems: 'center',
  },
  positionNumber: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#8b5cf6',
  },
  avatar: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: 12,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#FFFFFF',
  },
  userInfo: {
    flex: 1,
    marginLeft: 16,
  },
  userHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  userName: {
    fontSize: 16,
    fontWeight: '600',
    color: '#1f2937',
    flex: 1,
  },
  currentUserName: {
    color: '#8b5cf6',
  },
  countryFlag: {
    fontSize: 20,
    marginLeft: 8,
  },
  userStats: {
    flexDirection: 'row',
    gap: 16,
    marginBottom: 4,
  },
  statItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  statText: {
    fontSize: 12,
    color: '#6b7280',
    fontWeight: '500',
  },
  lastCheckin: {
    fontSize: 11,
    color: '#9ca3af',
    fontStyle: 'italic',
  },
});