import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { MaterialIcons } from '@expo/vector-icons';
import AsyncStorage from '@react-native-async-storage/async-storage';

export default function LesDemandes({ navigation }) {
  const [bons, setBons] = useState([]);
  const [userDirection, setUserDirection] = useState(null);

  const handleLogout = async () => {
    try {
      await AsyncStorage.clear();
      navigation.reset({
        index: 0,
        routes: [{ name: 'Login' }],
      });
    } catch (e) {
      console.error("Erreur lors de la déconnexion :", e);
    }
  };

  // Fonction pour supprimer un bon de la liste localement
  const removeBonFromList = (bonId) => {
    setBons(prevBons => prevBons.filter(bon => bon.idbon !== bonId));
  };

  useEffect(() => {
    const fetchUserDirection = async () => {
      const dir = await AsyncStorage.getItem('direction');
      setUserDirection(dir);
    };
    fetchUserDirection();

    fetch('http://192.168.1.66/stage/appcevital-js/screen/LesDemandes.php')
      .then(response => response.json())
      .then(data => setBons(data))
      .catch(error => console.error('Erreur:', error));
  }, []);

  // Ajouter un listener pour le focus de l'écran
  useEffect(() => {
    const unsubscribe = navigation.addListener('focus', () => {
      // Recharger les données quand l'écran redevient actif
      fetch('http://192.168.1.66/stage/appcevital-js/screen/LesDemandes.php')
        .then(response => response.json())
        .then(data => setBons(data))
        .catch(error => console.error('Erreur:', error));
    });

    return unsubscribe;
  }, [navigation]);

  const bonsFiltres = bons.filter(bon => bon.direction === userDirection);

  return (
    <ScrollView style={styles.scrollContainer} contentContainerStyle={styles.container}>
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <MaterialIcons name="logout" size={24} color='#012c57ff' />
      </TouchableOpacity>
      
      {bonsFiltres.map((bon, index) => (
        <TouchableOpacity 
          key={index} 
          style={styles.card}
          onPress={() => navigation.navigate('DetailBon', { 
            bon, 
            onBonProcessed: removeBonFromList // Passer la fonction de callback
          })}
        >
          <Text style={styles.nom}>{bon.nom_complet}</Text>
          <Text>Montant : {bon.montant} DA</Text>
          {bon.explication ? (
            <Text>Explication: {bon.explication}</Text>
          ) : null}
          <Text>Raison : {bon.raison}</Text>
          <Text>But: {bon.purpose}</Text>
          <Text>Date : {bon.date_de_bon}</Text>
        </TouchableOpacity>
      ))}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
   scrollContainer: {
    flex: 1,
    backgroundColor: '#012c57ff', // bleu sur toute la hauteur
  },
   container: {
    padding: 20,
  },
  card: {
    backgroundColor: '#e4e1e1ff',
    padding: 15,
    marginVertical: 8,
    borderRadius: 10,
    elevation: 2
  },
  nom: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom:5,
    color:'#012c57ff'
  },
  etat: {
    color:'#f0d523'
  },
  etatJaune: {
    color: 'orange'
  },
  logoutButton: {
  backgroundColor: '#f0d523ff',
  padding: 10,
  borderRadius: 8,
  marginLeft:300,
  alignSelf: 'center',
},
});
