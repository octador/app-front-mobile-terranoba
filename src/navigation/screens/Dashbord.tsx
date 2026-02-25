import React, { useState, useEffect } from 'react';
import {
  View,
  StyleSheet,
  ScrollView,
  ActivityIndicator,
  Text,
  Image,
} from 'react-native';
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

  useEffect(() => {
    const fetchTabs = async () => {
      try {
        const response = await fetch(`${API_URL}/dashboard`);
        console.log('API Response:', response);

        if (!response.ok) {
          throw new Error('Erreur serveur');
        }

        const data = await response.json();
        setTabs(data);
        console.log('Fetched tabs:', data);
        
      } catch (err) {
        console.error('Error fetching tabs:', err);
        setError('Impossible de charger les onglets');
      } finally {
        setLoading(false);
      }
    };

    fetchTabs();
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
        <Header city="Paris" tempMin={10} tempMax={20} tempCurrent={16} />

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
  text: {
    color: '#040404',
    marginTop: 8,
    fontSize: 14,
    fontWeight: '500',
  },
});
