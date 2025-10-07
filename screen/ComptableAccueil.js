import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Image} from 'react-native';
import image from '../assets/image.png'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

export default function ComptableAccueil({ navigation, route }) {
  const { username } = route.params;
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
const [count, setCount] = useState(0);

  const fetchCount = async () => {
    try {
      let response = await fetch("http://192.168.1.66/stage/appcevital-js/screen/get_pending_countcomptable.php.");
      let json = await response.json();
      setCount(json.count);
    } catch (error) {
      console.error(error);
    }
  };
   useEffect(() => {
    fetchCount();
    // rafraîchit toutes les 5 secondes
    const interval = setInterval(fetchCount, 5000);
    return () => clearInterval(interval);
  }, []);
  return (
    <View style={styles.container}>
      <TouchableOpacity onPress={handleLogout} style={styles.logoutButton}>
        <MaterialIcons name="logout" size={24} color='#012c57ff' />
     </TouchableOpacity>
       <View style={styles.logoContainer}>
        <Image source={image} style={{ width: 50, height: 50 }} />
      </View>
      <Text style={styles.title}>Bienvenue</Text>
      <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('Accueil')}
            >
              <Text style={styles.buttonText}>Mes demandes</Text>
      </TouchableOpacity>
      <TouchableOpacity
        style={styles.button}
        onPress={() => navigation.navigate('LesDemandestraite')}
      >
        <Text style={styles.buttonText}>Demandes en attente</Text>
        {count > 0 && (
        <View style={styles.badge}>
          <Text style={styles.badgeText}>{count}</Text>
        </View>
      )}
      </TouchableOpacity>
      <TouchableOpacity
              style={styles.button}
              onPress={() => navigation.navigate('Demandes')}
            >
              <Text style={styles.buttonText}>Demandes validées</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#012c57ff',
    alignItems: 'center',
    padding: 20,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 50,
  },
  title: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 80,
    color:'#f0d523'
  },
  button: {
    backgroundColor: '#f0d523ff',
    padding: 15,
    marginVertical: 10,
    borderRadius: 10,
    width: '80%',
    alignItems: 'center',
  },
  buttonText: {
    fontSize: 16,
    fontWeight: 'bold',
    color: '#012c57ff'
  },
 logoutButton: {
  backgroundColor: '#f0d523ff',
  padding: 10,
  borderRadius: 8,
  marginLeft:300,
  alignSelf: 'center',
},
 badge: {
    position: "absolute",
    top: -5,
    right: -5,
    backgroundColor: "red",
    borderRadius: 10,
    paddingHorizontal: 6,
    paddingVertical: 2,
  },
  badgeText: { color: "white", fontWeight: "bold" },
});
