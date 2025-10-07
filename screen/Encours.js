import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

export default function Encours({ navigation,route }) {
  const [bons, setBons] = useState([]);
  
  const fetchBons = async (nomUtilisateur) => {
    try {
      const requestBody = JSON.stringify({ nom_complet: nomUtilisateur });
      const response = await fetch("http://192.168.1.66/stage/appcevital-js/screen/Encours.php", {
        method: "POST",
        headers: { 
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: requestBody
      });

      if (!response.ok) throw new Error(`Erreur HTTP: ${response.status}`);

      const result = await response.json();
      if (result.success) {
        setBons(result.bons);
      } else {
        Alert.alert("Erreur", result.message || "Erreur de chargement des données");
      }
    } catch (error) {
      console.error("Erreur complète:", error);
      Alert.alert("Erreur", `Impossible de se connecter: ${error.message}`);
    }
  };

  useEffect(() => {
  const unsubscribe = navigation.addListener('focus', async () => {
    const nomComplet = await AsyncStorage.getItem('nom_complet');
    if (nomComplet) {
      fetchBons(nomComplet);
    }
  });

  return unsubscribe;
}, [navigation]);

  // ✅ Fonction pour supprimer
  const handleDelete = async (id) => {
    Alert.alert(
      "Confirmation",
      "Voulez-vous vraiment supprimer cette demande ?",
      [
        { text: "Annuler", style: "cancel" },
        {
          text: "Supprimer",
          onPress: async () => {
            try {
              const response = await fetch("http://192.168.1.66/stage/appcevital-js/screen/EncoursDelete.php", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ id }),
              });

              const result = await response.json();
              if (result.success) {
                // mettre à jour la liste localement
                setBons((prevBons) => prevBons.filter((bon) => bon.id !== id));
              } else {
                Alert.alert("Erreur", result.message || "Échec de suppression");
              }
            } catch (error) {
              console.error("Erreur suppression:", error);
              Alert.alert("Erreur", "Impossible de supprimer");
            }
          }
        }
      ]
    );
  };

  const renderItem = ({ item }) => (
    <View style={styles.item}>
      <TouchableOpacity
        onPress={() => navigation.navigate('DeatilBondemandeur', { bon: item })}
      >
        <Text style={styles.text}>Montant: {item.montant} DA</Text>
        <Text style={styles.text}>Raison: {item.raison}</Text>
        {item.nom_restaurant ? (
          <Text style={styles.text}>nom de restaurant: {item.nom_restaurant}</Text>
        ) : null}
        {item.ville_depart ? (
          <Text style={styles.text}>ville de départ: {item.ville_depart}</Text>
        ) : null}
        {item.ville_arrivee ? (
          <Text style={styles.text}>ville d'arivée: {item.ville_arrivee}</Text>
        ) : null}
        {item.nom_hotel ? (
          <Text style={styles.text}>nom de hotel: {item.nom_hotel}</Text>
        ) : null}
        {item.description ? (
          <Text style={styles.text}>description: {item.description}</Text>
        ) : null}
         {item.explication ? (
          <Text style={styles.text}>Explication: {item.explication}</Text>
        ) : null}
        <Text style={styles.text}>But: {item.purpose}</Text>
        <Text style={styles.text}>Date du bon : {item.date_de_bon}</Text>
      </TouchableOpacity>

      {/* ✅ bouton supprimer en bas à droite */}
      <TouchableOpacity
        style={styles.deleteButton}
        onPress={() => handleDelete(item.id)}
      >
        <MaterialIcons name="delete" size={24} color="white" />
      </TouchableOpacity>
    </View>
  );

  const handleLogout = async () => {
    try {
      await AsyncStorage.clear();
      navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    } catch (e) {
      console.error("Erreur lors de la déconnexion :", e);
    }
  };

  return (
    <View style={styles.scrollContainer}>
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
        <MaterialIcons name="logout" size={24} color='#012c57ff'/>
      </TouchableOpacity>

      <FlatList
        data={bons}
        renderItem={renderItem}
        keyExtractor={(item) => item.id.toString()}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  scrollContainer: {
    flex: 1,
    backgroundColor: '#012c57ff',
  },
  item: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    backgroundColor:'#eae7e7ff',
    margin:10,
    position: 'relative',
  },
  text: { fontSize: 16 },
  logoutButton: {
    backgroundColor: '#f0d523',
    padding: 10,
    borderRadius: 8,
    marginLeft:300,
    alignSelf: 'center',
    marginTop:10
  },
  deleteButton: {
    position: 'absolute',
    bottom: 10,
    right: 10,
    backgroundColor: 'red',
    padding: 8,
    borderRadius: 50,
  }
});
