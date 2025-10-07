import React, { useState, useEffect } from 'react';
import { StatusBar } from 'expo-status-bar';
import { StyleSheet, Text, View, Image, TextInput, TouchableOpacity , Alert} from 'react-native';
import image from '../assets/image.png'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Picker } from '@react-native-picker/picker'; 
import { MaterialIcons } from '@expo/vector-icons'; // <-- ajouter pour l'icône œil

export default function Login({ navigation }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false); // <-- state pour œil

const handleLogin = async () => {

  if (!email || !password) {
    Alert.alert("Erreur", "Veuillez remplir tous les champs");
    return;
  }

  // Vérif email valide
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    Alert.alert("Erreur", "Veuillez entrer un email valide");
    return;
  }

  if (password.length < 6) {
    Alert.alert("Erreur", "Le mot de passe doit contenir au moins 6 caractères");
    return;
  }

  const response = await fetch('http://192.168.1.66/stage/appcevital-js/screen/Login.php', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });

  const data = await response.json();

  if (data.status === 'success') {
   
    await AsyncStorage.setItem('firstName', data.firstName);
    await AsyncStorage.setItem('lastName', data.lastName);
    await AsyncStorage.setItem('nom_complet', data.username);
    await AsyncStorage.setItem('direction', data.direction);
    await AsyncStorage.setItem('email', data.email);
    
    setEmail('');
    setPassword('');

    if (data.direction === "non_assigné") {
      Alert.alert(
        "Information",
        "Veuillez attendre que l'administrateur vous attribue une direction, puis reconnectez-vous."
      );
      return; 
    }

    switch (data.role) {
  case 'approbateur':
    Alert.alert('Welcome ' + data.username);
    navigation.navigate('ApprobateuAccueil', { username: data.username });
    break;
  case 'demandeur':
    Alert.alert('Welcome ' + data.username);
    navigation.navigate('Accueil', { username: data.username });
    break;
  case 'comptable':
    Alert.alert('Welcome ' + data.username);
    navigation.navigate('ComptableAccueil', { username: data.username });
    break;
  case 'non_assigné':
    Alert.alert(
                "Information",
                "Veuillez attendre que l'administrateur vous attribue un rôle, puis reconnectez-vous."
              );
    break;

   
}

  } else {
    Alert.alert('Erreur', 'Identifiants incorrects');
  }
};

  return (
    <View style={styles.container}>
      <View style={styles.logoContainer}>
        <Image source={image} style={{ width: 50, height: 50 }} />
      </View>

      <Text style={styles.welcomeText}>Bienvenue</Text>
      <Text style={styles.subtitle}>connectez-vous</Text>
      <View style={styles.formContainer}>
          <TextInput
          style={styles.input}
          placeholder="email"
          placeholderTextColor="#999"
          value={email}
          onChangeText={setEmail}
          keyboardType="email-address"
          autoCapitalize="none"
        />
         {/* Champ mot de passe avec icône œil */}
        <View style={styles.passwordContainer}>
          <TextInput
            style={[ { flex: 1 }]}
            placeholder="mot de passe"
            placeholderTextColor="#999"
            secureTextEntry={!showPassword} // <--- bascule ici
            value={password} 
            onChangeText={setPassword}
          />
          <TouchableOpacity onPress={() => setShowPassword(!showPassword)}>
            <MaterialIcons 
              name={showPassword ? "visibility" : "visibility-off"} 
              size={24} 
              color="#666" 
              style={{ marginRight: 10 }}
            />
          </TouchableOpacity>
        </View>
        <TouchableOpacity onPress={handleLogin} style={styles.loginButton}>
          <Text  style={styles.loginButtonText}>se connecter</Text>
        </TouchableOpacity>
        <TouchableOpacity  onPress={() => navigation.navigate('Oublier_password')}>
          <Text style={styles.forgotPassword}>mot de passe oublié ?</Text>
        </TouchableOpacity>
      </View>
      <View style={styles.signupContainer}>
        <Text style={styles.signupText}>pas de compte ?</Text>
        <TouchableOpacity onPress={() => navigation.navigate('Inscrire')}>
          <Text style={styles.signupLink}>s'inscrire</Text>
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
    paddingTop: 150,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  logo: {
    width: 80,
    height: 80,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f6d70fff',
    marginBottom: 55,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    color: '#f6d70fff',
    opacity:0.7,
    marginBottom: 30,
    textAlign: 'center',
  },
  formContainer: {
    marginBottom: 20,
  },
  
  loginButton: {
    backgroundColor: '#f6d70fff', // Orange vif
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 20,
  },
  loginButtonText: {
    color: '#012c57ff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  forgotPassword: {
    color: '#f6d70fff',
    opacity:0.7,
    textAlign: 'center',
    fontSize: 14,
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
  signupContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: 20,
  },
  signupText: {
    color: '#f6d70fff',
    opacity:0.7,
  },
  signupLink: {
    color: '#f6d70fff',
    fontWeight: 'bold',
  },
  rowContainer: {
  flexDirection: 'row',
  justifyContent: 'space-between',
  marginBottom: 15,
},

halfInput: {
  flex: 1,
},
passwordContainer: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
    fontSize: 16,
    paddingLeft:10
  },
});
