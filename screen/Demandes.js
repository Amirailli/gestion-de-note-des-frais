import React, { useEffect, useState } from 'react';
import {
  View, Text, StyleSheet, FlatList, TouchableOpacity, Alert
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';

export default function Demandes({ navigation, route }) {
  const [bons, setBons] = useState([]);

  const fetchBons = async (nomUtilisateur) => {
    try {
      console.log("Envoi de nom_complet:", nomUtilisateur);

      const requestBody = JSON.stringify({ nom_complet: nomUtilisateur });

      const response = await fetch("http://192.168.1.66/stage/appcevital-js/screen/Demandes.php", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Accept": "application/json"
        },
        body: requestBody
      });

      if (!response.ok) {
        throw new Error(`Erreur HTTP: ${response.status}`);
      }

      const result = await response.json();
      console.log("Réponse du serveur:", result);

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
    const chargerNom = async () => {
      const nomComplet = await AsyncStorage.getItem('nom_complet');
      if (nomComplet) {
        fetchBons(nomComplet);
      } else {
        Alert.alert("Erreur", "Utilisateur non connecté");
      }
    };
    chargerNom();
  }, []);

  const renderItem = ({ item }) => {
    let etatColor = '#f6d70fff'; // Couleur par défaut
    let etatTexte = item.etat;

    if (item.etat === 'refusé') {
      etatColor = 'red';
      if (item.raison_refus) {
      etatTexte += ` - ${item.raison_refus}`;
    }
    } else if (item.etat === 'valider') {
      etatColor = 'green';
      etatTexte += ' - Vous pouvez prendre votre argent après quelques jours';
    } 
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
              const response = await fetch("http://192.168.1.66/stage/appcevital-js/screen/BonsDelete.php", {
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

    return (
      <View style={styles.item}>
        <Text style={styles.text}>{item.nom_complet}</Text>
        <Text style={styles.text}>Montant: {item.montant} DA</Text>
        <Text style={styles.text}>Raison: {item.raison}</Text>
        <Text style={styles.text}>Date du bon : {item.date_de_bon}</Text>
        <Text style={styles.text}>Date du desicion : {item.date_desicion}</Text>
        <TouchableOpacity
                style={styles.deleteButton}
                onPress={() => handleDelete(item.id)}
              >
                <MaterialIcons name="delete" size={24} color="white" />
        </TouchableOpacity>
      </View>
    );
  };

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

  return (
     <View 
    style={styles.scrollContainer}  // 🎨 Background sur toute la page
    contentContainerStyle={styles.container} // Padding / alignements
  >
        <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
  <MaterialIcons name="logout" size={24} color="black" />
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
    backgroundColor: '#012c57ff', // bleu sur toute la hauteur
  },
   container: {
    padding: 20,
    
  },
  item: {
    borderWidth: 1,
    borderColor: '#ccc',
    borderRadius: 8,
    padding: 10,
    backgroundColor:'#eae7e7ff',
    margin:10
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
