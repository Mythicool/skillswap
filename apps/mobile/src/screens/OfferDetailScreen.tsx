import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  ScrollView,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { offersApi } from '../services/api';
import { Offer } from '../types';
import Toast from 'react-native-toast-message';

export default function OfferDetailScreen({ route, navigation }: any) {
  const { offerId } = route.params;
  const [offer, setOffer] = useState<Offer | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchOffer();
  }, [offerId]);

  const fetchOffer = async () => {
    try {
      const response = await offersApi.getById(offerId);
      setOffer(response.data);
    } catch (error) {
      console.error('Error fetching offer:', error);
      Toast.show({
        type: 'error',
        text1: 'Failed to load offer',
      });
      navigation.goBack();
    } finally {
      setLoading(false);
    }
  };

  if (loading || !offer) {
    return (
      <View style={styles.loadingContainer}>
        <Text>Loading...</Text>
      </View>
    );
  }

  return (
    <ScrollView style={styles.container}>
      <View style={styles.content}>
        <Text style={styles.title}>{offer.title}</Text>
        
        <View style={styles.creatorInfo}>
          <View style={styles.rating}>
            <Ionicons name="star" size={20} color="#fbbf24" />
            <Text style={styles.ratingText}>
              {offer.creator.rating.toFixed(1)} ({offer.creator.name})
            </Text>
          </View>
          {offer.location && (
            <View style={styles.location}>
              <Ionicons name="location-outline" size={20} color="#64748b" />
              <Text style={styles.locationText}>{offer.location}</Text>
            </View>
          )}
          {offer.isRemote && (
            <View style={styles.remoteBadge}>
              <Text style={styles.remoteText}>Remote Available</Text>
            </View>
          )}
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Description</Text>
          <Text style={styles.description}>{offer.description}</Text>
        </View>

        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Skills</Text>
          <View style={styles.skillRow}>
            <Text style={styles.skillLabel}>Offering:</Text>
            <Text style={styles.skillValue}>{offer.skillOffered}</Text>
          </View>
          {offer.skillWanted && (
            <View style={styles.skillRow}>
              <Text style={styles.skillLabel}>Wants:</Text>
              <Text style={styles.skillValue}>{offer.skillWanted}</Text>
            </View>
          )}
          {offer.credits > 0 && (
            <View style={styles.skillRow}>
              <Text style={styles.skillLabel}>Credits:</Text>
              <Text style={styles.skillValue}>{offer.credits}</Text>
            </View>
          )}
        </View>

        <TouchableOpacity style={styles.contactButton}>
          <Text style={styles.contactButtonText}>Contact {offer.creator.name}</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  content: {
    padding: 16,
  },
  title: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 16,
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    marginBottom: 24,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  ratingText: {
    fontSize: 16,
    color: '#374151',
    marginLeft: 4,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 16,
    marginBottom: 8,
  },
  locationText: {
    fontSize: 16,
    color: '#64748b',
    marginLeft: 4,
  },
  remoteBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 12,
    paddingVertical: 4,
    borderRadius: 16,
    marginBottom: 8,
  },
  remoteText: {
    fontSize: 14,
    color: '#166534',
    fontWeight: '600',
  },
  section: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    color: '#64748b',
    lineHeight: 24,
  },
  skillRow: {
    flexDirection: 'row',
    marginBottom: 8,
  },
  skillLabel: {
    fontSize: 16,
    fontWeight: '600',
    color: '#374151',
    width: 80,
  },
  skillValue: {
    fontSize: 16,
    color: '#64748b',
    flex: 1,
  },
  contactButton: {
    backgroundColor: '#3b82f6',
    padding: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 8,
  },
  contactButtonText: {
    color: 'white',
    fontSize: 18,
    fontWeight: '600',
  },
});
