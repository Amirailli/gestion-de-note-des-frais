import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function Accueil({ route, navigation }) {
  const { username } = route.params || { username: 'Utilisateur' };
  const handleLogout = async () => {
  try {
    await AsyncStorage.clear(); // ou AsyncStorage.removeItem('clé') si tu veux enlever juste une
    navigation.reset({
      index: 0,
      routes: [{ name: 'Login' }],
    });
  } catch (e) {
    console.error("Erreur lors de la déconnexion :", e);
  }
};
  return (
    <View style={styles.container}>
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
  <MaterialIcons name="logout" size={24} color='#012c57ff' />
</TouchableOpacity>
      <Text style={styles.welcomeText}>Bienvenue</Text>

      <TouchableOpacity onPress={() => navigation.navigate('ScanEcran')} style={styles.button}>
        <Text style={styles.buttonText}> Nouvelle demande</Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => navigation.navigate('Encours')} style={styles.button}>
        <Text style={styles.buttonText}>Demandes en cours </Text>
      </TouchableOpacity>
      
      <TouchableOpacity onPress={() => navigation.navigate('Finale')} style={styles.button}>
        <Text style={styles.buttonText}> Demandes traitées </Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 20,
    backgroundColor: '#012c57ff',
  },
  welcomeText: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 40,
    color:'#f6d70fff',
  },
  button: {
    backgroundColor: '#f0d523ff',
    padding: 15,
    marginVertical: 10,
    borderRadius: 10,
    width: '100%',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color:'#012c57ff'
  },
  logoutButton: {
  backgroundColor: '#f0d523ff',
  padding: 10,
  borderRadius: 8,
  marginLeft:300,
  alignSelf: 'center',
},
});
