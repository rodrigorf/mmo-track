import React, { useState, useEffect, useMemo } from 'react';
import { View, Text, ScrollView, TouchableOpacity, 
         Modal, Image, ActivityIndicator, FlatList } from 'react-native';
import { MaterialCommunityIcons, Feather } from '@expo/vector-icons';
import { useRouter, useFocusEffect } from 'expo-router';
import { useUserStore } from '../store/userStore';
import { supabase } from '@/supabase/supabase';
import countryFlags from '@/utils/countryFlags';
import rankingStyles from '../styles/rankingStyles';
import TabNavigation from '../components/TabNavigation';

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

  const fetchUsers = async (reset = false, pageToFetch = page) => {
    console.log('fetchUsers called', { reset, pageToFetch, currentUsersCount: users.length });
    setLoading(true);
    if (reset) {
      setHasMore(true);
      pageToFetch = 0;
    }

    let query = supabase
      .from('users')
      .select(`
        id,
        tag,
        level,
        country_code,
        user_games(count)
      `)
      .range(pageToFetch * PAGE_SIZE, pageToFetch * PAGE_SIZE + PAGE_SIZE - 1);

    if (filterCountry !== 'all') {
      query = query.eq('country_code', filterCountry);
    }

    // Adicionar ordenação na query para garantir consistência
    switch (sortBy) {
      case 'level':
        query = query.order('level', { ascending: false });
        break;
      case 'games':
        // Para games, vamos ordenar por level primeiro já que user_games(count) é complexo
        query = query.order('level', { ascending: false });
        break;
      case 'country':
        query = query.order('country_code', { ascending: true });
        break;
      default:
        query = query.order('level', { ascending: false });
    }

    const { data, error } = await query;
    console.log('Query result', { dataLength: data?.length, error, pageToFetch });
    if (error) {
      console.error('Error fetching users:', error);
      if (reset) setUsers([]);
      setLoading(false);
      setHasMore(false);
      return;
    }

    // Busca avatares ativos em paralelo
    const userIds = (data || []).map((u: any) => u.id);
    let avatarMap: Record<string, string | null> = {};
    if (userIds.length > 0) {
      // Busca todos os user_avatars ativos para esses usuários
      const { data: userAvatars } = await supabase
        .from('user_avatars')
        .select('user_id, avatar_id')
        .in('user_id', userIds)
        .eq('is_active', true);
      const avatarIds = userAvatars?.map((ua: any) => ua.avatar_id) || [];
      // Busca URLs dos avatars
      let avatarUrlMap: Record<string, string> = {};
      if (avatarIds.length > 0) {
        const { data: avatarsData } = await supabase
          .from('avatars')
          .select('id, url')
          .in('id', avatarIds);
        if (avatarsData) {
          avatarsData.forEach((a: any) => {
            avatarUrlMap[a.id] = a.url;
          });
        }
      }
      // Monta o map user_id -> avatar_url
      if (userAvatars) {
        userAvatars.forEach((ua: any) => {
          avatarMap[ua.user_id] = avatarUrlMap[ua.avatar_id] || null;
        });
      }
    }

    const mapped = (data || []).map((u: any) => ({
      id: u.id,
      userName: u.tag,
      avatarUrl: avatarMap[u.id] || null,
      mmorpgLevel: u.level,
      totalGamesAdded: u.user_games?.[0]?.count || 0,
      countrycode: u.country_code,
    }));

    if (reset) {
      setUsers(mapped);
    } else {
      setUsers(prev => {
        // Evitar duplicatas - filtrar usuários que já existem
        const existingIds = new Set(prev.map(u => u.id));
        const newUsers = mapped.filter(u => !existingIds.has(u.id));
        console.log('Filtering duplicates', { 
          totalMapped: mapped.length, 
          filteredNew: newUsers.length,
          existingCount: prev.length 
        });
        return [...prev, ...newUsers];
      });
    }
    const newHasMore = mapped.length === PAGE_SIZE;
    setHasMore(newHasMore);
    console.log('fetchUsers completed', { 
      mappedLength: mapped.length, 
      reset, 
      newHasMore
    });
    setLoading(false);
  };

  useFocusEffect(
    React.useCallback(() => {
      setPage(0);
      setUsers([]);
      setHasMore(true); 
      fetchUsers(true);
    }, [filterCountry, sortBy])
  );

  // Effect para carregar mais dados quando a página muda
  useEffect(() => {
    if (page > 0 && !loading) {
      fetchUsers(false, page);
    }
  }, [page]);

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
          return (a.countrycode || '').localeCompare(b.countrycode || '');
        default:
          return 0;
      }
    });
  }, [users, sortBy]);

  const availableCountries = useMemo(() => {
    const countries = [...new Set(users.map(u => u.countrycode).filter(Boolean))];
    return countries.sort();
  }, [users]);

  const handleUserPress = (rankUser: any) => {
    router.push(`/profile/${rankUser.id}`);
  };

  const handleLoadMore = () => {
    console.log('handleLoadMore called', { loading, hasMore, currentPage: page });
    if (!loading && hasMore) {
      console.log('Setting page to:', page + 1);
      setPage(prev => prev + 1);
    }
  };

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
          <MaterialCommunityIcons name="trophy" size={24} color="#FFD700" />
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
            <Feather name="chevron-down" size={20} color="#6b7280" style={{ marginLeft: 8 }} />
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
                    <MaterialCommunityIcons name="trophy" size={14} color="#FFD700" />
                    <Text style={rankingStyles.statText}>Level {item.mmorpgLevel}</Text>
                  </View>
                  <View style={rankingStyles.statItem}>
                    <MaterialCommunityIcons name="gamepad-variant" size={14} color="#8B5CF6" />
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
                Swipe down to load more users...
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
      <TabNavigation />
    </View>
  );
}