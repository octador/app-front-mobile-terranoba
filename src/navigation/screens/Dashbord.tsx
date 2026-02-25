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
    const fetchWeather = async () => {
      try {
        // 1️⃣ Demande permission
        const { status } = await Location.requestForegroundPermissionsAsync();

        if (status !== 'granted') {
          setError('Permission de localisation refusée');
          return;
        }

        // 2️⃣ Récupération position
        const location = await Location.getCurrentPositionAsync({});
        const { latitude, longitude } = location.coords;

        console.log('Position:', latitude, longitude);

        // 3️⃣ Appel API avec coords
        const response = await fetch(
          `${API_URL}/weather?lat=${latitude}&lon=${longitude}`
        );

        if (!response.ok) {
          throw new Error('Erreur météo');
        }

        const data = await response.json();
        setWeatherData(data);
      } catch (err) {
        console.error('Erreur météo:', err);
        setError('Impossible de récupérer la météo');
      }
    };

    const fetchTabs = async () => {
      try {
        const response = await fetch(`${API_URL}/dashboard`);

        if (!response.ok) {
          throw new Error('Erreur serveur');
        }

        const data = await response.json();
        setTabs(data);
      } catch (err) {
        console.error('Error fetching tabs:', err);
        setError('Impossible de charger les onglets');
      } finally {
        setLoading(false);
      }
    };

    fetchTabs();
    fetchWeather();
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
          tempMin={weatherData?.tempMin || 0}
          tempMax={weatherData?.tempMax || 0}
          tempCurrent={weatherData?.tempCurrent || 0}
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