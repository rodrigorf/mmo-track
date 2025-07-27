import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, 
         Modal, Image, ActivityIndicator, FlatList } from 'react-native';
import { Trophy, Gamepad2, ChevronDown } from 'lucide-react-native';
import { useRouter, useFocusEffect } from 'expo-router';
import { useUserStore } from '../../store/userStore';
import { supabase } from '@/supabase/supabase';
import countryFlags from '@/utils/countryFlags';
import rankingStyles from '../../styles/rankingStyles';

export default function RankingScreen() {
  const router = useRouter();
  const { user } = useUserStore();
  const [sortBy, setSortBy] = useState<'level' | 'games' | 'country'>('level');
  const [filterCountry, setFilterCountry] = useState<string>('all');
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [users, setUsers] = useState<any[]>([]);
  const [countries, setCountries] = useState<{ countrycode: string; countryname: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const PAGE_SIZE = 25;

  const fetchUsers = async (reset = false) => {
    setLoading(true);
    if (reset) setHasMore(true);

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
      `)
      .range(page * PAGE_SIZE, page * PAGE_SIZE + PAGE_SIZE - 1);

    if (filterCountry !== 'all') {
      query = query.eq('country_code', filterCountry);
    }

    const { data, error } = await query;
    if (error) {
      if (reset) setUsers([]);
      setLoading(false);
      setHasMore(false);
      return;
    }

    const mapped = (data || []).map((u: any) => ({
      id: u.id,
      userName: u.tag,
      avatarUrl: u.avatars?.url || null,
      mmorpgLevel: u.level,
      totalGamesAdded: u.user_games?.[0]?.count || 0,
      countrycode: u.country_code,
    }));

    if (reset) {
      setUsers(mapped);
    } else {
      setUsers(prev => [...prev, ...mapped]);
    }
    setHasMore(mapped.length === PAGE_SIZE);
    setLoading(false);
  };

  useFocusEffect(
    React.useCallback(() => {
      setPage(0);
      setUsers([]);
      setHasMore(true); 
      fetchUsers(true);
    }, [filterCountry])
  );

  // Sorting
  const sortedUsers = useMemo(() => {
    const arr = [...users];
    return arr.sort((a, b) => {
      switch (sortBy) {
        case 'level':
          if (b.mmorpgLevel !== a.mmorpgLevel) return b.mmorpgLevel - a.mmorpgLevel;
          return b.totalGamesAdded - a.totalGamesAdded;
        case 'games':
          if (b.totalGamesAdded !== a.totalGamesAdded) return b.totalGamesAdded - a.totalGamesAdded;
          return b.mmorpgLevel - a.mmorpgLevel;
        case 'country':
          const countryCompare = a.countrycode.localeCompare(b.countrycode);
          if (countryCompare !== 0) return countryCompare;
          return b.mmorpgLevel - a.mmorpgLevel;
        default:
          return 0;
      }
    });
  }, [users, sortBy]);

  // Get unique countries for filter
  const availableCountries = useMemo(() => {
    const countries = [...new Set(users.map(u => u.countrycode).filter(Boolean))];
    return countries.sort();
  }, [users]);

  const handleUserPress = (rankUser: any) => {
    router.push(`/profile/${rankUser.id}`);
  };

  const handleLoadMore = () => {
    if (!loading && hasMore) {
      setPage(prev => prev + 1);
    }
  };

  useEffect(() => {
    if (page > 0) fetchUsers(false);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page]);

  useEffect(() => {
    const fetchCountries = async () => {
      const { data, error } = await supabase
        .from('countries')
        .select('countrycode, countryname')
        .order('countryname', { ascending: true });
      if (!error && data) setCountries([{ countrycode: 'all', countryname: 'All countries' }, ...data]);
    };
    fetchCountries();
  }, []);

  return (
    <View style={rankingStyles.container}>
      {/* Header */}
      <View style={rankingStyles.header}>
        <View style={rankingStyles.headerContent}>
          <Trophy size={24} color="#FFD700" />
          <Text style={rankingStyles.headerTitle}>MMOTrack Ranking</Text>
        </View>
      </View>

      {/* Filters */}
      <View style={rankingStyles.filtersContainer}>
        <View style={rankingStyles.sortContainer}>
          <Text style={rankingStyles.filterLabel}>Sort by:</Text>
          <View style={rankingStyles.sortButtons}>
            <TouchableOpacity
              style={[rankingStyles.sortButton, sortBy === 'level' && rankingStyles.sortButtonActive]}
              onPress={() => setSortBy('level')}
            >
              <Text style={[rankingStyles.sortButtonText, sortBy === 'level' && rankingStyles.sortButtonTextActive]}>
                Level
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[rankingStyles.sortButton, sortBy === 'games' && rankingStyles.sortButtonActive]}
              onPress={() => setSortBy('games')}
            >
              <Text style={[rankingStyles.sortButtonText, sortBy === 'games' && rankingStyles.sortButtonTextActive]}>
                Games
              </Text>
            </TouchableOpacity>
            <TouchableOpacity
              style={[rankingStyles.sortButton, sortBy === 'country' && rankingStyles.sortButtonActive]}
              onPress={() => setSortBy('country')}
            >
              <Text style={[rankingStyles.sortButtonText, sortBy === 'country' && rankingStyles.sortButtonTextActive]}>
                Country
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Country Filter - Dropdown */}
        <View style={rankingStyles.countryFilterContainer}>
          <Text style={rankingStyles.filterLabel}>Filter by country:</Text>
          <TouchableOpacity
            style={rankingStyles.dropdown}
            onPress={() => setShowCountryDropdown(!showCountryDropdown)}
          >
            <Text style={rankingStyles.dropdownText}>
              {filterCountry === 'all'
                ? 'All countries'
                : countries.find(c => c.countrycode === filterCountry)?.countryname || filterCountry}
            </Text>
            <ChevronDown 
              size={20} 
              color="#6B7280" 
              style={[rankingStyles.dropdownIcon, showCountryDropdown && rankingStyles.dropdownIconRotated]} 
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
              style={rankingStyles.modalOverlay}
              activeOpacity={1}
              onPress={() => setShowCountryDropdown(false)}
            >
              <View style={rankingStyles.dropdownModal}>
                <ScrollView style={rankingStyles.dropdownList}>
                  {countries.map((country) => (
                    <TouchableOpacity
                      key={country.countrycode}
                      style={[rankingStyles.dropdownItem, filterCountry === country.countrycode && rankingStyles.dropdownItemSelected]}
                      onPress={() => {
                        setFilterCountry(country.countrycode);
                        setShowCountryDropdown(false);
                      }}
                    >
                      <Text style={[
                        rankingStyles.dropdownItemText,
                        filterCountry === country.countrycode && rankingStyles.dropdownItemTextSelected
                      ]}>
                        {country.countrycode === 'all'
                          ? 'All countries'
                          : `${countryFlags[country.countrycode] || ''} ${country.countryname}`}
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
      <FlatList
        data={sortedUsers}
        keyExtractor={item => item.id}
        renderItem={({ item, index }) => (
          <View
            key={item.id}
            style={rankingStyles.rankingItemContainer}
          >
            <TouchableOpacity
              style={[
                rankingStyles.rankingItem,
                item.id === user?.id && rankingStyles.currentUserItem
              ]}
              onPress={() => handleUserPress(item)}
              activeOpacity={0.7}
            >
              <View style={rankingStyles.rankingPosition}>
                <Text style={rankingStyles.positionNumber}>#{index + 1}</Text>
              </View>

              {item.avatarUrl ? (
                <Image
                  source={{ uri: item.avatarUrl }}
                  style={rankingStyles.avatar}
                />
              ) : (
                <View style={[rankingStyles.avatar, { backgroundColor: '#8B5CF6' }]}>
                  <Text style={rankingStyles.avatarText}>{item.userName?.charAt(0).toUpperCase() || 'U'}</Text>
                </View>
              )}

              <View style={rankingStyles.userInfo}>
                <View style={rankingStyles.userHeader}>
                  <Text style={[rankingStyles.userName, item.id === user?.id && rankingStyles.currentUserName]}>
                    {item.userName}
                  </Text>
                  <Text style={rankingStyles.countryFlag}>
                    {countryFlags[item.countrycode]}
                  </Text>
                </View>

                <View style={rankingStyles.userStats}>
                  <View style={rankingStyles.statItem}>
                    <Trophy size={14} color="#FFD700" />
                    <Text style={rankingStyles.statText}>Level {item.mmorpgLevel}</Text>
                  </View>
                  <View style={rankingStyles.statItem}>
                    <Gamepad2 size={14} color="#8B5CF6" />
                    <Text style={rankingStyles.statText}>{item.totalGamesAdded} games</Text>
                  </View>
                </View>
              </View>
            </TouchableOpacity>
          </View>
        )}
        onEndReached={handleLoadMore}
        onEndReachedThreshold={0.5}
        ListFooterComponent={
          loading ? (
            <ActivityIndicator size="large" color="#8B5CF6" />
          ) : hasMore ? (
            <View style={{ alignItems: 'center', padding: 16 }}>
              <Text style={{ color: '#8B5CF6', fontSize: 14 }}>
                Deslize para baixo para carregar mais usuários...
              </Text>
            </View>
          ) : (
            <View style={{ alignItems: 'center', padding: 16 }}>
              <Text style={{ color: '#6b7280', fontSize: 14 }}>
                All data already loaded.
              </Text>
            </View>
          )
        }
        ListEmptyComponent={
          !loading
            ? (
              <View style={{ alignItems: 'center', padding: 32 }}>
                <Text style={{ color: '#8B5CF6', fontSize: 16, textAlign: 'center' }}>
                  No users found for the selected country.
                </Text>
              </View>
            )
            : null
        }
      />
    </View>
  );
}