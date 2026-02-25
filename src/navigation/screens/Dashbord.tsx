import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Text,
} from 'react-native';
import * as Location from 'expo-location';
import { useNavigation } from '@react-navigation/native';
import Header from '../../components/Header';
import DashboardCard from '../../components/DashbordCard';
import FixedSection from '../../components/FixedSection';

const API_URL = 'http://192.168.1.52:3000';

export default function Dashboard() {
  const navigation = useNavigation();
  const [tabs, setTabs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [weatherData, setWeatherData] = useState<any>(null);

  useEffect(() => {
  const loadData = async () => {
    try {
      setLoading(true);

      const { status } =
        await Location.requestForegroundPermissionsAsync();

      if (status !== 'granted') {
        setError('Permission de localisation refusée');
        return;
      }

      const location = await Location.getCurrentPositionAsync({});
      const { latitude, longitude } = location.coords;

      const [tabsRes, weatherRes] = await Promise.all([
        fetch(`${API_URL}/dashboard`),
        fetch(`${API_URL}/weather?lat=${latitude}&lon=${longitude}`),
      ]);

      if (!tabsRes.ok || !weatherRes.ok) {
        throw new Error('Erreur serveur');
      }

      const tabsData = await tabsRes.json();
      const weatherData = await weatherRes.json();

      setTabs(tabsData);
      setWeatherData(weatherData);
    } catch (err) {
      console.error(err);
      setError('Impossible de charger les données');
    } finally {
      setLoading(false);
    }
  };

  loadData();
}, []);

  const renderRows = () => {
    const rows = [];

    for (let i = 0; i < tabs.length; i += 2) {
      rows.push(
        <View style={styles.columnsContainer} key={i}>
          {tabs.slice(i, i + 2).map((tab) => (
            <View style={styles.column} key={tab.id}>
              <DashboardCard
                title={tab.name}
                image={{ uri: `${API_URL}${tab.imageUrl}` }}
                onPress={() =>
                  navigation.navigate('HomeTabs', {
                    screen: tab.screen,
                  })
                }
              />
            </View>
          ))}
        </View>
      );
    }

    return rows;
  };

  if (loading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" />
      </View>
    );
  }

  if (error) {
    return (
      <View style={styles.loadingContainer}>
        <Text>{error}</Text>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <ScrollView>
        <Header
          city={weatherData?.city || 'Votre position'}
          tempCurrent={weatherData?.tempCurrent || 0}
          humidity={weatherData?.humidity || 0}
          description={weatherData?.description}
        />

        <FixedSection title="Tableau de bord">
          {renderRows()}
        </FixedSection>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  columnsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
  },
  column: {
    width: '49%',
    marginBottom: 10,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
});