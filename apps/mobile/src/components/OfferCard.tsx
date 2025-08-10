import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { Offer } from '../types';

interface OfferCardProps {
  offer: Offer;
  onPress: () => void;
}

export default function OfferCard({ offer, onPress }: OfferCardProps) {
  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString();
  };

  return (
    <TouchableOpacity style={styles.card} onPress={onPress}>
      <View style={styles.header}>
        <Text style={styles.title} numberOfLines={2}>
          {offer.title}
        </Text>
        {offer.similarity && (
          <View style={styles.matchBadge}>
            <Ionicons name="flash" size={12} color="#3b82f6" />
            <Text style={styles.matchText}>
              {Math.round(offer.similarity * 100)}%
            </Text>
          </View>
        )}
      </View>

      <Text style={styles.description} numberOfLines={3}>
        {offer.description}
      </Text>

      <View style={styles.skillsContainer}>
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

      <View style={styles.footer}>
        <View style={styles.creatorInfo}>
          <View style={styles.rating}>
            <Ionicons name="star" size={16} color="#fbbf24" />
            <Text style={styles.ratingText}>
              {offer.creator.rating.toFixed(1)}
            </Text>
          </View>
          {offer.location && (
            <View style={styles.location}>
              <Ionicons name="location-outline" size={16} color="#64748b" />
              <Text style={styles.locationText} numberOfLines={1}>
                {offer.location}
              </Text>
            </View>
          )}
          {offer.isRemote && (
            <View style={styles.remoteBadge}>
              <Text style={styles.remoteText}>Remote</Text>
            </View>
          )}
        </View>
        <Text style={styles.date}>{formatDate(offer.createdAt)}</Text>
      </View>

      {offer.matchReason && (
        <View style={styles.matchReason}>
          <Text style={styles.matchReasonText}>{offer.matchReason}</Text>
        </View>
      )}
    </TouchableOpacity>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: 'white',
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.1,
    shadowRadius: 3.84,
    elevation: 5,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 8,
  },
  title: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#1e293b',
    flex: 1,
    marginRight: 8,
  },
  matchBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#dbeafe',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
  },
  matchText: {
    fontSize: 12,
    color: '#3b82f6',
    fontWeight: '600',
    marginLeft: 2,
  },
  description: {
    fontSize: 14,
    color: '#64748b',
    lineHeight: 20,
    marginBottom: 12,
  },
  skillsContainer: {
    marginBottom: 12,
  },
  skillRow: {
    flexDirection: 'row',
    marginBottom: 4,
  },
  skillLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#374151',
    width: 80,
  },
  skillValue: {
    fontSize: 14,
    color: '#64748b',
    flex: 1,
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  creatorInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  rating: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 12,
  },
  ratingText: {
    fontSize: 14,
    color: '#374151',
    marginLeft: 4,
  },
  location: {
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 8,
    flex: 1,
  },
  locationText: {
    fontSize: 12,
    color: '#64748b',
    marginLeft: 2,
  },
  remoteBadge: {
    backgroundColor: '#dcfce7',
    paddingHorizontal: 8,
    paddingVertical: 2,
    borderRadius: 12,
  },
  remoteText: {
    fontSize: 10,
    color: '#166534',
    fontWeight: '600',
  },
  date: {
    fontSize: 12,
    color: '#64748b',
  },
  matchReason: {
    marginTop: 8,
    backgroundColor: '#dbeafe',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 6,
  },
  matchReasonText: {
    fontSize: 12,
    color: '#3b82f6',
  },
});
