import React, { useState } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity , Alert} from 'react-native';
import image from '../assets/image.png'; 
import AsyncStorage from '@react-native-async-storage/async-storage';


export default function Oublier_password({ navigation }) {
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');

  
const handlecheck = async () => {
  // Vérifier si champs vides
  if (!username || !email) {
    Alert.alert("Erreur", "Veuillez remplir tous les champs");
    return;
  }

  // Vérifier format email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    Alert.alert("Erreur", "Veuillez entrer un email valide");
    return;
  }
  
  try {
    const response = await fetch('http://192.168.1.66/stage/appcevital-js/screen/forgot_password.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ username, email }),
    });

    const data = await response.json();

    console.log("Réponse du serveur :", data); // Debug

    if (data.status === 'success') {
      await AsyncStorage.setItem('nom_complet', username);
      setUsername('');
      setEmail('');
      navigation.navigate('réinitialiser');
    } else {
      Alert.alert('Erreur', data.message || 'Identifiants incorrects');
    }
  } catch (error) {
    console.error("Erreur lors du fetch :", error);
    Alert.alert('Erreur de connexion au serveur = ' + error);
  }
};

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image source={image} style={{ width: 50, height: 50 }} />
      </View>
      <View style={styles.formContainer}>
        <TextInput
          style={styles.input}
          placeholder="nom complet"
          placeholderTextColor="#999"
          autoCapitalize="none"
          value={username} 
          onChangeText={setUsername}
        />
        <TextInput
          style={styles.input}
          placeholder="email"
          placeholderTextColor="#999"
          keyboardType="email-address"
          autoCapitalize="none"
          value={email} 
          onChangeText={setEmail}
        />
        <TouchableOpacity onPress={handlecheck} style={styles.loginButton}>
          <Text  style={styles.loginButtonText}>Vérifier</Text>
        </TouchableOpacity>
      </View>
      <StatusBar style="auto" />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#012c57ff',
    paddingHorizontal: 25,
    paddingTop: 130,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 120,
  },
  logo: {
    width: 80,
    height: 80,
  },
  formContainer: {
    marginBottom: 20,
  },
  input: {
    height: 50,
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 15,
    marginBottom: 15,
    fontSize: 16,
    backgroundColor: '#f9f9f9',
  },
  loginButton: {
    backgroundColor: '#f6d70fff', // Orange vif
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 25,
    marginBottom: 20,
  },
  loginButtonText: {
    color: '#012c57ff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  
});
