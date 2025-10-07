import React, { useState, useEffect } from 'react';
import {
  View, Image, StyleSheet, Text,
  TouchableOpacity, TextInput, ScrollView , Modal ,KeyboardAvoidingView, Platform , FlatList
} from 'react-native';
import * as ImagePicker from 'expo-image-picker';
import { Picker } from '@react-native-picker/picker';
import { Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import DateTimePicker from '@react-native-community/datetimepicker';
import { MaterialIcons } from '@expo/vector-icons';
import ImageViewer from 'react-native-image-zoom-viewer';
import Autocomplete from 'react-native-autocomplete-input';

export default function ScanEcran( {navigation} ) {
  const [image, setImage] = useState(null);
  const [nom, setNom] = useState('');
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [montant, setMontant] = useState('');
  const [raison, setRaison] = useState('');
  const [nomRestaurant, setNomRestaurant] = useState('');
  const [villeDepart, setVilleDepart] = useState('');
  const [villeArrivee, setVilleArrivee] = useState('');
  const [nomHebergement, setNomHebergement] = useState('');
  const [description, setDescription] = useState('');
  const [date, setDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [explication, setExplication] = useState('');
  const [purpose, setPurpose] = useState('');

  const villes = ["Alger", "Annaba", "Oran", "Constantine", "Tizi Ouzou", "Blida" ,"Setif", "Batna" , "Chlef"];
  const [showSuggestionsDepart, setShowSuggestionsDepart] = useState(false);
  const [showSuggestionsArrivee, setShowSuggestionsArrivee] = useState(false);
  
  const [isSubmitting, setIsSubmitting] = useState(false);

  const [visible, setVisible] = useState(false);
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

  useEffect(() => {
  const fetchUserName = async () => {
    const storedLastName = await AsyncStorage.getItem('lastName');
    const storedFirstName = await AsyncStorage.getItem('firstName');
    if (storedFirstName && storedLastName) {
      setLastName(storedLastName);
      setFirstName(storedFirstName);
      setNom(`${storedLastName} ${storedFirstName}`); // Pour soumission
    }
  };
  fetchUserName();
}, []);


  const takePhoto = async () => {
    const { status } = await ImagePicker.requestCameraPermissionsAsync();
    if (status !== 'granted') {
      alert('Permission caméra refusée');
      return;
    }

    const result = await ImagePicker.launchCameraAsync({
      allowsEditing: true,
      quality: 1,
      base64: true 
    });

    if (!result.canceled) {
      setImage(result.assets[0].uri);

    }
  };
 const handleSubmit = async () => {
  if (isSubmitting) return; // ⛔ Empêche le double-clic
  setIsSubmitting(true);

  try {
    let base64Image = null;

    // Conversion de l'image seulement si elle existe
    if (image) {
      try {
        const response = await fetch(image);
        const blob = await response.blob();
        base64Image = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onloadend = () => {
            const base64data = reader.result.split(',')[1];
            resolve(base64data);
          };
          reader.onerror = reject;
          reader.readAsDataURL(blob);
        });
      } catch (error) {
        console.error("Erreur conversion image:", error);
        Alert.alert("Erreur", "Impossible de traiter l'image");
        return;
      }
    }

    // Validation des champs obligatoires
    if (!nom || !montant || !raison || !purpose || !explication) {
      Alert.alert("Erreur", "Veuillez remplir tous les champs obligatoires");
      setIsSubmitting(false);
      return;
    }
    const userDirection = await AsyncStorage.getItem('direction');
    const email =await AsyncStorage.getItem('email');

    const data = {
      nom_complet: nom,
      montant: parseFloat(montant),
      explication: explication,
      raison: raison,
      nom_restaurant: raison === 'restauration' ? nomRestaurant : null,
      depart: raison === 'transport' ? villeDepart : null,
      arrivee: raison === 'transport' ? villeArrivee : null,
      nom_hotel: raison === 'hebergement' ? nomHebergement : null,
      description: (raison === 'formation' || raison === 'materiel' || raison === 'autres') ? description : null,
      photo_pris: !!image,
      date_depense: date.toISOString().split('T')[0],
      photo: base64Image ,
      purpose: purpose,
      direction: userDirection ,
      email: email,
    };

    console.log("Données envoyées:", data); // Debug

    const response = await fetch("http://192.168.1.66/stage/appcevital-js/screen/ScanScreen.php", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify(data)
    });

    const responseText = await response.text();
    console.log("Réponse brute:", responseText); // Debug

    let result;
    try {
      result = JSON.parse(responseText);
    } catch (e) {
       console.error("⚠️ Réponse non JSON reçue:", responseText);
      throw new Error("Réponse serveur invalide");
    }

    if (!response.ok) {
      throw new Error(result.message || "Erreur serveur");
    }

    if (result.success) {
      Alert.alert("Succès", result.message || "Demande enregistrée avec succès");
      // Réinitialisation du formulaire
      setImage(null);
      setMontant('');
      setRaison('');
      setNomRestaurant('');
      setVilleDepart('');
      setVilleArrivee('');
      setNomHebergement('');
      setDescription('');
      setExplication('');
      setPurpose('');
    } else {
      Alert.alert("Erreur", result.message || "Erreur lors de l'enregistrement");
    }
  } catch (error) {
    console.error("Erreur complète:", error);
    Alert.alert("Erreur", error.message || "Une erreur est survenue");
  }finally {
    setIsSubmitting(false); // 🔓 Toujours réactiver le bouton à la fin
  }
};
  return (
    <KeyboardAvoidingView
      style={{ flex: 1 }}
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
    <ScrollView 
    style={styles.scrollContainer}  // 🎨 Background sur toute la page
    contentContainerStyle={styles.container} // Padding / alignements
  >
      <TouchableOpacity style={styles.logoutButton} onPress={handleLogout}>
  <MaterialIcons name="logout" size={24} color='#012c57ff' />
</TouchableOpacity>
      <TouchableOpacity style={styles.button} onPress={takePhoto}>
        <Text style={styles.buttonText}>prendre une photo</Text>
      </TouchableOpacity>

      {/* ✅ Affichage image avec zoom */}
      {image && (
        <>
          <TouchableOpacity onPress={() => setVisible(true)}>
            <Image source={{ uri: image }} style={styles.image} />
          </TouchableOpacity>

          <Modal visible={visible} transparent={true} onRequestClose={() => setVisible(false)}>
            <ImageViewer
              imageUrls={[{ url: image }]}
              enableSwipeDown
              onSwipeDown={() => setVisible(false)}
            />
          </Modal>
        </>
      )}
      
      <Text style={{ marginLeft: 7 , color:'#f6d70fff' }}>Bénéficiaire :</Text>
<View style={styles.nameRow}>
  <TextInput
  style={[styles.input, styles.halfInput]}
  placeholder="Last Name"
  value={lastName}
  onChangeText={(text) => {
    setLastName(text);
    setNom(`${text} ${firstName}`);
  }}
/>
<TextInput
  style={[styles.input, styles.halfInput]}
  placeholder="First Name"
  value={firstName}
  onChangeText={(text) => {
    setFirstName(text);
    setNom(`${lastName} ${text}`);
  }}
/>

</View>

<View style={styles.nameRowM}>    
  <TextInput
        placeholder="montant "
        value={montant}
        onChangeText={(text) => {
    // Autoriser uniquement les chiffres et le point
    let clean = text.replace(/[^0-9.]/g, "");

    // Si l'utilisateur entre juste un ".", on force "0."
    if (clean === ".") clean = "0.";

    setMontant(clean);
  }}
  onBlur={() => {
    // Quand il sort du champ, on force 2 décimales
    if (montant) {
      setMontant(parseFloat(montant).toFixed(2));
    }
  }}
        keyboardType="numeric"
        style={[styles.input, styles.inputMontant]}
      />
      
  <TouchableOpacity onPress={() => setShowDatePicker(true)} style={[styles.input, styles.inputMontant]}>
    <Text>
    {date.toLocaleDateString("fr-FR", {
      weekday: "short",  // lun, mar, mer...
      day: "2-digit",    // 01
      month: "short",    // sept.
      year: "numeric"    // 2025   // 1
    })}
  </Text>
  </TouchableOpacity>

 {showDatePicker && (
  <DateTimePicker
    value={date}
    mode="date"
    display="default"
    onChange={(event, selectedDate) => {
      setShowDatePicker(false);
      if (selectedDate) {
        setDate(selectedDate);
      }
    }}
  />
 )}

</View>
 <TextInput
  placeholder="expliquer "
  value={explication}
  onChangeText={setExplication}
  style={styles.input}
  multiline
/>

      <Text style={styles.label}>Raison du remboursement</Text>
      <Picker
        selectedValue={raison}
        onValueChange={setRaison}
        style={styles.inputt}
        dropdownIconColor="#f0d523"  
      >
        <Picker.Item label="-- Sélectionner --" value="" />
        <Picker.Item label="Transport (métro, taxi, etc.)" value="transport" />
        <Picker.Item label="Carburant / Péage / Parking" value="carburant" />
        <Picker.Item label="Hébergement (hôtel, Airbnb)" value="hebergement" />
        <Picker.Item label="Restauration (repas, client)" value="restauration" />
        <Picker.Item label="Événement ou Formation" value="formation" />
        <Picker.Item label="Fournitures / Matériel" value="materiel" />
        <Picker.Item label="Autres (avance, frais exceptionnels)" value="autres" />
      </Picker>

      {/* Champs conditionnels */}
   {raison === 'transport' && (
  <>
    {/* Ville de départ */}
    <TextInput
      placeholder="Ville de départ"
      value={villeDepart}
      onChangeText={(text) => {
        setVilleDepart(text);
        setShowSuggestionsDepart(true); // afficher suggestions
      }}
      style={styles.input}
    />
    {showSuggestionsDepart && villeDepart.length > 0 && (
      <View style={{ maxHeight: 120, backgroundColor: "#fff", borderRadius: 5 }}>
        {villes
          .filter(v => v.toLowerCase().startsWith(villeDepart.toLowerCase()))
          .map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => {
                setVilleDepart(item);
                setShowSuggestionsDepart(false); // cacher après sélection
              }}
              style={{ padding: 8, borderBottomWidth: 1, borderBottomColor: "#ccc" }}
            >
              <Text>{item}</Text>
            </TouchableOpacity>
          ))}
      </View>
    )}

    {/* Ville d'arrivée */}
    <TextInput
      placeholder="Ville d'arrivée"
      value={villeArrivee}
      onChangeText={(text) => {
        setVilleArrivee(text);
        setShowSuggestionsArrivee(true); // afficher suggestions
      }}
      style={styles.input}
    />
    {showSuggestionsArrivee && villeArrivee.length > 0 && (
      <View style={{ maxHeight: 120, backgroundColor: "#fff", borderRadius: 5 }}>
        {villes
          .filter(v => v.toLowerCase().startsWith(villeArrivee.toLowerCase()))
          .map((item, index) => (
            <TouchableOpacity
              key={index}
              onPress={() => {
                setVilleArrivee(item);
                setShowSuggestionsArrivee(false); // cacher après sélection
              }}
              style={{ padding: 8, borderBottomWidth: 1, borderBottomColor: "#ccc" }}
            >
              <Text>{item}</Text>
            </TouchableOpacity>
          ))}
      </View>
    )}
  </>
)}


      {raison === 'restauration' && (
        <TextInput
          placeholder="Nom du restaurant"
          value={nomRestaurant}
          onChangeText={setNomRestaurant}
          style={styles.input}
        />
      )}

      {raison === 'hebergement' && (
        <TextInput
          placeholder="Nom de l'hôtel ou logement"
          value={nomHebergement}
          onChangeText={setNomHebergement}
          style={styles.input}
        />
      )}

      {(raison === 'formation' || raison === 'materiel' || raison === 'autres') && (
        <TextInput
          placeholder="Description"
          value={description}
          onChangeText={setDescription}
          style={styles.input}
        />
      )}

       <TextInput
  placeholder="description"
  value={purpose}
  onChangeText={setPurpose}
  style={styles.input}
  multiline
/>
      <TouchableOpacity 
  style={[styles.submitButton, isSubmitting && { opacity: 0.6 }]} 
  onPress={handleSubmit} 
  disabled={isSubmitting}  // ⛔ Bloqué si en cours
>
  <Text style={styles.buttonText}>
    {isSubmitting ? "Envoi..." : "Soumettre"}
  </Text>
</TouchableOpacity>

    </ScrollView>
     </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
 scrollContainer: {
    flex: 1,
    backgroundColor: '#012c57ff', // bleu sur toute la hauteur
  },
   container: {
    padding: 20,
    paddingBottom: 40,
  },
  button: {
    backgroundColor: '#f0d523',
    padding: 15,
    borderRadius: 10,
    alignItems: 'center',
    marginBottom: 10,
    marginTop:10
  },
  buttonText: {
    color: '#012c57ff',
    fontWeight: 'bold',
    fontSize: 16
  },
  image: {
    width: 280,
    height: 280,
    marginTop: 10,
    marginBottom:10,
    borderRadius: 10,
    alignSelf: 'center'
  },
  input: {
    borderColor: '#ccc',
    borderWidth: 1,
    borderRadius: 8,
    padding: 10,
    marginVertical: 8,
    backgroundColor: '#dad9d9ff',
  },
  inputt: {
   color:'#f6d70fff',
   fontWeight:'bold',
    marginVertical: 8,
  },
  inputMontant:{
   width: 172,
  },
  label: {
    marginTop: 10,

    color:'#f6d70fff'
  },
  submitButton: {
    backgroundColor: '#f0d523',
    padding: 10,
    borderRadius: 10,
    alignItems: 'center',
    marginTop: 20,
    width:150,
    alignSelf: 'center' 
  },
  nameRow: {
  flexDirection: 'row',
  justifyContent: 'space-between',
},
  nameRowM: {
  flexDirection: 'row',
  gap:5,
},
halfInput: {
  flex: 1,
  marginRight: 5
},
 logoutButton: {
  backgroundColor: '#f0d523ff',
  padding: 10,
  borderRadius: 8,
  marginLeft:300,
  alignSelf: 'center',
  color:'#012c57ff'
},
});
