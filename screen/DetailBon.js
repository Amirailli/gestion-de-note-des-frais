import React, { useState } from 'react';
import { View, Text, StyleSheet, Button, Alert, Image, TouchableOpacity, Modal, TextInput} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons';
import ImageViewer from 'react-native-image-zoom-viewer';

export default function DetailBon({ route, navigation }) {
  const { bon, onBonProcessed } = route.params; // Récupérer le callback
  const [modalVisible, setModalVisible] = useState(false);
  const [refuseReason, setRefuseReason] = useState('');
  const [visible, setVisible] = useState(false);

  const handleUpdaterefuse = () => {
    Alert.alert(
      'Refuser',
      'Êtes-vous sûr de vouloir refuser cette demande ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { text: 'Oui', onPress: () => setModalVisible(true) }
      ]
    );
  };

  const sendRefuseReason = async () => {
    if (!refuseReason.trim()) {
      Alert.alert('Erreur', 'Veuillez entrer une raison.');
      return;
    }
    try {
      const response = await fetch('http://192.168.1.66/stage/appcevital-js/screen/DetailBonRefus.php', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify({
          id: bon.idbon,
          raison_refus: refuseReason
        }),
      });
      const data = await response.json();
      if (data.status === 'success') {
        Alert.alert('Succès', 'La demande a été refusée.');
        setModalVisible(false);
        
        // Appeler le callback pour supprimer le bon de la liste
        if (onBonProcessed) {
          onBonProcessed(bon.idbon);
        }
        
        navigation.goBack();
      } else {
        Alert.alert('Erreur', data.message || 'Échec du traitement');
      }
    } catch (error) {
      console.error('Erreur:', error);
      Alert.alert('Erreur', 'Une erreur est survenue.');
    }
  };

  const handleUpdatevalide = () => {
    Alert.alert(
      'Valider',
      'Êtes-vous sûr de vouloir valider cette demande ?',
      [
        { text: 'Annuler', style: 'cancel' },
        { 
          text: 'Oui, valider', 
          style: 'destructive', 
          onPress: async () => {
            try {
              const nomapprobateur = await AsyncStorage.getItem('nom_complet');
              const response = await fetch('http://192.168.1.66/stage/appcevital-js/screen/DetailBonValide.php', {
                method: 'POST',
                headers: {
                  'Content-Type': 'application/json'
                },
                body: JSON.stringify({
                  id: bon.idbon,
                  valide_par: nomapprobateur
                }),
              });
              
              const data = await response.json();
              if (data.status === 'success') {
                Alert.alert('Succès', 'La demande a été validée.');
                
                // Appeler le callback pour supprimer le bon de la liste
                if (onBonProcessed) {
                  onBonProcessed(bon.idbon);
                }
                
                navigation.goBack();
              } else {
                Alert.alert('Erreur', data.message || 'Échec du traitement');
              }
            } catch (error) {
              console.error('Erreur:', error);
              Alert.alert('Erreur', 'Une erreur est survenue.');
            }
          }
        }
      ]
    );
  };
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
     <View 
    style={styles.scrollContainer}  // 🎨 Background sur toute la page
    contentContainerStyle={styles.container} // Padding / alignements
  >
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
  <MaterialIcons name="logout" size={24} color='#012c57ff' />
</TouchableOpacity>
<Text style={styles.title}>Détails de la demande</Text>
       {bon.image_path ? (
        <>
        <TouchableOpacity onPress={() => setVisible(true)}>
        <Image
          source={{ uri: `http://192.168.1.66/stage/appcevital-js/screen/${bon.image_path}` }}
          style={styles.image}
          resizeMode="cover"
          onError={(e) => console.log("Erreur de chargement de l'image:", e.nativeEvent.error)}
        />
         </TouchableOpacity>
         <Modal visible={visible} transparent={true} onRequestClose={() => setVisible(false)}>
            <ImageViewer
              imageUrls={[{ url: `http://192.168.1.66/stage/appcevital-js/screen/${bon.image_path}` }]}
              enableSwipeDown
              onSwipeDown={() => setVisible(false)}
            />
          </Modal>
          </>
      ) : (
        <Text style={styles.noImageText}>Aucune image disponible</Text>
      )}

      <Text style={styles.label}>Nom complet : <Text style={styles.value}>{bon.nom_complet}</Text></Text>
      <Text style={styles.label}>Montant : <Text style={styles.value}>{bon.montant} DA</Text></Text>
      {bon.explication ? (
            <Text style={styles.label}>Explication:<Text style={styles.value}>{bon.explication} </Text> </Text>
          ) : null}
      <Text style={styles.label}>Raison : <Text style={styles.value}>{bon.raison}</Text></Text>
      <Text style={styles.label}>But:<Text style={styles.value}> {bon.purpose}</Text> </Text>
      <Text style={styles.label}>Direction:<Text style={styles.value}>  {bon.direction}</Text> </Text>
      <Text style={styles.label}>Date : <Text style={styles.value}>{bon.date_de_bon}</Text></Text>

      
      <View style={styles.buttonContainer}>
          <Button title="Valider" color="green" onPress={() => handleUpdatevalide('valide')} />
          <Button title="Refuser" color="red" onPress={() => handleUpdaterefuse('refuse')} />
      </View>
     
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalBackground}>
          <View style={styles.modalContent}>
            <Text style={styles.modalTitle}>Raison du refus</Text>
            <TextInput
              style={styles.input}
              placeholder="Entrez la raison..."
              value={refuseReason}
              onChangeText={setRefuseReason}
              multiline
            />
            <View style={styles.modalButtons}>
              <Button title="Annuler" color="red"  onPress={() => setModalVisible(false)} />
              <Button title="Envoyer" color="green" onPress={sendRefuseReason} />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
   scrollContainer: {
    flex: 1,
    backgroundColor: '#012c57ff', // bleu sur toute la hauteur
    paddingLeft:10
  },
  title: {
    fontSize: 20,
    marginBottom: 20,
    fontWeight: 'bold',
    color:'#ccc'
  },
  label: {
    fontSize: 16,
    marginVertical: 5,
    color:'#ccc'
  },
  value: {
    fontWeight: 'bold',
    
  },
  logoutButton: {
    backgroundColor: '#f0d523ff',
    padding: 10,
    borderRadius: 8,
    marginLeft: 300,
    alignSelf: 'center',
    marginTop:'10'
  },
  image: {
    width: 300,
    height: 300,
    marginBottom: 20,
    borderRadius: 10
  },
  noImageText: {
    fontStyle: 'italic',
    color: '#f0d523',
    opacity:0.7,
    marginBottom:10,
    marginLeft:15
  },
  buttonContainer: {
    marginTop: 30,
    flexDirection: 'row',
    justifyContent: 'space-around'
  },
modalBackground: { flex: 1, justifyContent: 'center', alignItems: 'center', backgroundColor: 'rgba(0,0,0,0.5)' },
  modalContent: { backgroundColor: '#fff', padding: 20, borderRadius: 10, width: '80%' },
  modalTitle: { fontSize: 18, fontWeight: 'bold', marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#ccc', padding: 10, borderRadius: 5, minHeight: 60 },
  modalButtons: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 15 },
   
});
