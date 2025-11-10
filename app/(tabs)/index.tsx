import { Ionicons } from '@expo/vector-icons';
import React from 'react';
import {
  ScrollView,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

export default function HomeScreen() {
  const divisions = ['R1', 'R2', 'R3 Nord', 'R3 Sud'];
  const r4Poules = ['Poule A', 'Poule B', 'Poule C', 'Poule D'];

  return (
    <View className="flex-1 bg-background">
      {/* Header */}
      <View className="flex-row justify-between items-center px-4 pt-12 pb-4 bg-card">
        <Text className="text-2xl font-bold text-textPrimary">
          ⚽️ Actu Foot Mayotte
        </Text>
        <TouchableOpacity>
          <Ionicons name="notifications-outline" size={24} color="#FFFFFF" />
        </TouchableOpacity>
      </View>

      <ScrollView className="flex-1 p-4">
        {/* Section Matchs du jour */}
        <View className="mb-6">
          <Text className="text-xl font-bold text-textPrimary mb-2">
            Matchs du Jour
          </Text>
          <View className="bg-card rounded-xl p-4 items-center">
            <Text className="text-base text-textSecondary mb-1">
              Aucun match aujourd'hui
            </Text>
            <Text className="text-sm text-textSecondary text-center">
              Les matchs apparaîtront ici 🏆
            </Text>
          </View>
        </View>

        {/* Section Derniers Résultats */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-xl font-bold text-textPrimary">
              Derniers Résultats
            </Text>
            <TouchableOpacity>
              <Text className="text-sm text-primary">Voir tout →</Text>
            </TouchableOpacity>
          </View>
          <View className="bg-card rounded-xl p-4 items-center">
            <Text className="text-base text-textSecondary">
              Aucun résultat récent
            </Text>
          </View>
        </View>

        {/* Section Divisions */}
        <View className="mb-6">
          <Text className="text-xl font-bold text-textPrimary mb-2">
            📊 Divisions
          </Text>
          <View className="flex-row flex-wrap" style={{ gap: 8 }}>
            {divisions.map((division) => (
              <TouchableOpacity
                key={division}
                className="bg-card px-4 py-3 rounded-lg flex-1 items-center border border-border"
                style={{ minWidth: '45%', marginBottom: 8 }}
              >
                <Text className="text-base font-semibold text-textPrimary">
                  {division}
                </Text>
                <Text className="text-xs text-textSecondary mt-1">
                  Voir classement
                </Text>
              </TouchableOpacity>
            ))}
          </View>
          
          {/* R4 Poules */}
          <View className="mt-3">
            <Text className="text-sm font-semibold text-textSecondary mb-2">
              Régional 4
            </Text>
            <View className="flex-row flex-wrap" style={{ gap: 8 }}>
              {r4Poules.map((poule) => (
                <TouchableOpacity
                  key={poule}
                  className="bg-card px-3 py-2 rounded-lg border border-border"
                  style={{ marginBottom: 8, marginRight: 8 }}
                >
                  <Text className="text-sm text-textPrimary">{poule}</Text>
                </TouchableOpacity>
              ))}
            </View>
          </View>
        </View>

        {/* Section Top Buts */}
        <View className="mb-6">
          <View className="flex-row justify-between items-center mb-2">
            <Text className="text-xl font-bold text-textPrimary">
              🔥 Top Buts de la Semaine
            </Text>
            <TouchableOpacity>
              <Text className="text-sm text-primary">Voir tout →</Text>
            </TouchableOpacity>
          </View>
          <View className="bg-card rounded-xl p-4 items-center">
            <Text className="text-base text-textSecondary mb-1">
              Bientôt disponible
            </Text>
            <Text className="text-sm text-textSecondary text-center">
              Les meilleurs buts seront ici 🎥
            </Text>
          </View>
        </View>

        {/* Call to Action */}
        <View className="bg-card rounded-xl p-6 items-center mb-8 border-2 border-primary">
          <Ionicons name="add-circle" size={48} color="#2ECC71" />
          <Text className="text-2xl font-bold text-textPrimary mt-2">
            Contribuer
          </Text>
          <Text className="text-base text-textSecondary text-center mt-1 mb-4">
            Partage les scores et vidéos des matchs !
          </Text>
          <TouchableOpacity className="bg-primary px-6 py-3 rounded-lg">
            <Text className="text-base font-bold text-background">
              Commencer
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </View>
  );
}