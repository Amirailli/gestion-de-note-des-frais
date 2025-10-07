import React, { useState, useEffect } from 'react';  
import { 
  View, Text, StyleSheet, Image, TouchableOpacity, Modal, 
  Alert, TextInput, ScrollView, KeyboardAvoidingView, 
  Platform, Keyboard, TouchableWithoutFeedback 
} from 'react-native'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons'; 
import ImageViewer from 'react-native-image-zoom-viewer'; 
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';  

export default function DetailBonDemandeur({ route, navigation }) { 
  const { bon } = route.params; 
  const [visible, setVisible] = useState(false); 

  const [montant, setMontant] = useState(bon.montant.toString());
  const [explication, setExplication] = useState(bon.explication || "");
  const [raison, setRaison] = useState(bon.raison || "");
  const [purpose, setPurpose] = useState(bon.purpose || "");
  const [direction, setDirection] = useState(bon.direction || "");
  const [newImage, setNewImage] = useState(null);

  // ✅ Champs conditionnels
  const [villeDepart, setVilleDepart] = useState("");
  const [villeArrivee, setVilleArrivee] = useState("");
  const [nomRestaurant, setNomRestaurant] = useState("");
  const [nomHebergement, setNomHebergement] = useState("");
  const [description, setDescription] = useState("");

  // ✅ Charger valeurs initiales selon la raison
  useEffect(() => {
    if (bon.raison === "transport") {
      setVilleDepart(bon.ville_depart || "");
      setVilleArrivee(bon.ville_arrivee || "");
    } else if (bon.raison === "restauration") {
      setNomRestaurant(bon.nom_restaurant || "");
    } else if (bon.raison === "hebergement") {
      setNomHebergement(bon.nom_hotel || "");
    } else if (["formation", "materiel", "autres"].includes(bon.raison)) {
      setDescription(bon.description || "");
    }
  }, [bon]);

  const handleLogout = async () => { 
    try { 
      await AsyncStorage.clear(); 
      navigation.reset({ index: 0, routes: [{ name: 'Login' }] });
    } catch (e) { 
      console.error("Erreur lors de la déconnexion :", e); 
    } 
  };

  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission caméra refusée');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
    });

    if (!result.canceled) {
      setNewImage(result.assets[0].uri); 
    }
  };

  const handleModifier = async () => {
    try {
      const response = await fetch(`http://192.168.1.66/stage/appcevital-js/screen/check_valide.php?id=${bon.id}`);  
      const data = await response.json(); 

      if (data.exists) { 
        Alert.alert("Erreur", "Impossible de modifier : ce bon est déjà validé par votre responsable."); 
        return; 
      } 

      const formData = new FormData(); 
      formData.append("id", bon.id); 
      formData.append("nom_complet", bon.nom_complet); 
      formData.append("montant", montant); 
      formData.append("explication", explication); 
      formData.append("raison", raison); 
      formData.append("purpose", purpose); 
      formData.append("date_de_bon", bon.date_de_bon); 
      formData.append("direction", direction); 

      // ✅ Champs conditionnels
      if (raison === "transport") {
        formData.append("ville_depart", villeDepart);
        formData.append("ville_arrivee", villeArrivee);
      } else if (raison === "restauration") {
        formData.append("nom_restaurant", nomRestaurant);
      } else if (raison === "hebergement") {
        formData.append("nom_hotel", nomHebergement);
      } else if (["formation", "materiel", "autres"].includes(raison)) {
        formData.append("description", description);
      }
         
      if (newImage) { 
        let filename = newImage.split('/').pop(); 
        let match = /\.(\w+)$/.exec(filename); 
        let type = match ? `image/${match[1]}` : `image`; 
        formData.append("image", { uri: newImage, name: filename, type }); 
      } else {
        formData.append("image_path", bon.image_path || "");
      }

      const updateResponse = await fetch("http://192.168.1.66/stage/appcevital-js/screen/update_bon.php", {
        method: "POST", 
        body: formData,
        headers: { 
          "Content-Type": "multipart/form-data" 
        }
      }); 

      const updateData = await updateResponse.json(); 

      if (updateData.success) { 
        Alert.alert("Succès", "Bon modifié avec succès !"); 
        navigation.goBack();
      } else { 
        Alert.alert("Erreur", updateData.message || "Échec de la modification."); 
      } 

    } catch (error) { 
      console.error(error); 
      Alert.alert("Erreur", "Un problème est survenu lors de la modification."); 
    } 
  };

  return ( 
    <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === "ios" ? "padding" : "height"} keyboardVerticalOffset={80}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={styles.container}>
          <ScrollView style={styles.scrollContainer} contentContainerStyle={{ paddingBottom: 120 }} keyboardShouldPersistTaps="handled">

            {/* Déconnexion */}
            <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}> 
              <MaterialIcons name="logout" size={24} color="#012c57ff" /> 
            </TouchableOpacity>

            <Text style={styles.title}>Détails de la demande</Text> 

            {/* ✅ Image */}
            {(newImage || bon.image_path) ? (
              <>
                <TouchableOpacity onPress={() => setVisible(true)}> 
                  <Image 
                    source={{ uri: newImage || `http://192.168.1.66/stage/appcevital-js/screen/${bon.image_path}` }} 
                    style={styles.image}
                    resizeMode="cover" 
                  /> 
                </TouchableOpacity>

                <Modal visible={visible} transparent onRequestClose={() => setVisible(false)}> 
                  <ImageViewer 
                    imageUrls={[{ url: newImage || `http://192.168.1.66/stage/appcevital-js/screen/${bon.image_path}` }]} 
                    enableSwipeDown 
                    onSwipeDown={() => setVisible(false)} 
                  /> 
                </Modal>
              </>
            ) : (
              <Text style={styles.noImageText}>Aucune image disponible</Text> 
            )}

            <TouchableOpacity style={styles.imageButton} onPress={takePhoto}>
              <Text style={{ color: "#012c57", fontWeight: "bold" }}>Changer l'image</Text>
            </TouchableOpacity>

            {/* Champs modifiables */}
            <Text style={styles.label}>Montant :</Text>
            <TextInput value={montant} onChangeText={setMontant} keyboardType="numeric" style={[styles.input, styles.inputMontant]} />

            <Text style={styles.label}>Explication :</Text>
            <TextInput style={styles.input} value={explication} onChangeText={setExplication} multiline />

            <Text style={styles.label}>Raison :</Text>
            <Picker selectedValue={raison} onValueChange={setRaison} style={styles.input} dropdownIconColor="#f0d523">
              <Picker.Item label="-- Sélectionner --" value="" />
              <Picker.Item label="Transport" value="transport" />
              <Picker.Item label="Carburant" value="carburant" />
              <Picker.Item label="Hébergement" value="hebergement" />
              <Picker.Item label="Restauration" value="restauration" />
              <Picker.Item label="Formation" value="formation" />
              <Picker.Item label="Matériel" value="materiel" />
              <Picker.Item label="Autres" value="autres" />
            </Picker>

            {/* ✅ Champs conditionnels */}
            {raison === "transport" && (
              <>
                <TextInput placeholder="Ville de départ" value={villeDepart} onChangeText={setVilleDepart} style={styles.input} />
                <TextInput placeholder="Ville d'arrivée" value={villeArrivee} onChangeText={setVilleArrivee} style={styles.input} />
              </>
            )}

            {raison === "restauration" && (
              <TextInput placeholder="Nom du restaurant" value={nomRestaurant} onChangeText={setNomRestaurant} style={styles.input} />
            )}

            {raison === "hebergement" && (
              <TextInput placeholder="Nom de l'hôtel" value={nomHebergement} onChangeText={setNomHebergement} style={styles.input} />
            )}

            {(raison === "formation" || raison === "materiel" || raison === "autres") && (
              <TextInput placeholder="Description" value={description} onChangeText={setDescription} style={styles.input} />
            )}

            <Text style={styles.label}>But :</Text>
            <TextInput style={styles.input} value={purpose} onChangeText={setPurpose} />

            <Text style={styles.label}>Direction :</Text>
            <TextInput style={styles.input} value={direction} onChangeText={setDirection} />

            <Text style={styles.label}>Date : <Text style={styles.value}>{bon.date_de_bon}</Text></Text> 
           
          </ScrollView>

          <View style={styles.fixedButtonContainer}>
            <TouchableOpacity style={styles.editButton} onPress={handleModifier}>
              <Text style={styles.editButtonText}>Valider la modification</Text>
            </TouchableOpacity>
          </View>
        </View>
      </TouchableWithoutFeedback>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({ 
  container: { flex: 1, backgroundColor: '#012c57ff' },
  scrollContainer: { flex: 1, padding: 15 }, 
  title: { fontSize: 20, marginBottom: 10, fontWeight: 'bold', color: '#ccc' },
  label: { fontSize: 16, marginVertical: 5, color: '#ccc' }, 
  value: { fontWeight: 'bold'  }, 
  logoutButton: { backgroundColor: '#f0d523ff', padding: 10, borderRadius: 8, alignSelf: 'flex-end', marginTop: 10 },
  image: { width: 200, height: 200, marginBottom: 10, borderRadius: 10, alignSelf: "center" }, 
  noImageText: { fontStyle: 'italic', color: '#f0d523', opacity: 0.7, marginBottom: 10, textAlign: "center" },
  imageButton: { backgroundColor: "#f0d523", padding: 10, borderRadius: 8, alignItems: "center", marginBottom: 20 },
  input: { backgroundColor: '#012c57ff', borderRadius: 6, padding: 8, marginBottom: 10, borderColor: "#fff", borderWidth: 1, color:"#fff"},
  fixedButtonContainer: { position: "absolute", bottom: 15, left: 15, right: 15, alignItems: "center" },
  editButton: { backgroundColor: '#f0d523', padding: 15, borderRadius: 8, width: "100%", alignItems: "center" },
  editButtonText: { fontSize: 16, fontWeight: "bold", color: "#012c57" }
});
