import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons'; // Icône œil

export default function Réinitialiser({ navigation }) {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showNewPassword, setShowNewPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const handleReset = async () => {
    const username = await AsyncStorage.getItem('nom_complet');
    if (!username) {
      Alert.alert("Erreur", "Utilisateur non trouvé. Veuillez recommencer.");
      navigation.navigate('forgot_password');
      return;
    }

    if (newPassword !== confirmPassword) {
      Alert.alert("Erreur", "Les mots de passe ne correspondent pas.");
      return;
    }

    try {
      const response = await fetch('http://192.168.1.66/stage/appcevital-js/screen/Reset.php', {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          username: username, 
          new_password: newPassword 
        }),
      });

      const responseText = await response.text();
      if (!responseText) {
        throw new Error("Réponse vide du serveur");
      }

      const data = JSON.parse(responseText);
      console.log("Réponse du serveur:", data);

      if (data.status === 'success') {
        Alert.alert("Succès", data.message || "Mot de passe modifié !");

        setNewPassword('');
        setConfirmPassword('');

        if (data.direction === "non_assigné") {
          Alert.alert(
            "Information",
            "Veuillez attendre que l'administrateur vous attribue une direction, puis reconnectez-vous."
          );
          navigation.navigate('Login');
          return; 
        }

        switch (data.role) {
          case 'approbateur':
            navigation.navigate('ApprobateurAccueil', { username: data.username });
            break;
          case 'demandeur':
            navigation.navigate('Accueil', { username: data.username });
            break;
          case 'comptable':
            navigation.navigate('ComptableAccueil', { username: data.username });
            break;
          case 'non_assigné':
            Alert.alert(
              "Information",
              "Veuillez attendre que l'administrateur vous attribue un rôle , puis reconnectez-vous."
            );
            navigation.navigate('Login');
            break;
        }
      } else {
        Alert.alert("Erreur", data.message || "Erreur inconnue");
      }

    } catch (error) {
      console.error("Erreur complète:", error);
      Alert.alert(
        "Erreur", 
        error.message.includes("JSON") 
          ? "Réponse invalide du serveur" 
          : "Erreur de connexion"
      );
    } finally {
      setNewPassword('');
      setConfirmPassword('');
    }
  };

  return (
    <View style={styles.container}>

      {/* Nouveau mot de passe avec œil */}
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Nouveau mot de passe"
          style={styles.input}
          secureTextEntry={!showNewPassword}
          value={newPassword}
          onChangeText={setNewPassword}
        />
        <TouchableOpacity onPress={() => setShowNewPassword(!showNewPassword)}>
          <MaterialIcons 
            name={showNewPassword ? "visibility" : "visibility-off"} 
            size={24} 
            color="gray" 
          />
        </TouchableOpacity>
      </View>

      {/* Confirmation mot de passe avec œil */}
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Confirmez le mot de passe"
          style={styles.input}
          secureTextEntry={!showConfirmPassword}
          value={confirmPassword}
          onChangeText={setConfirmPassword}
        />
        <TouchableOpacity onPress={() => setShowConfirmPassword(!showConfirmPassword)}>
          <MaterialIcons 
            name={showConfirmPassword ? "visibility" : "visibility-off"} 
            size={24} 
            color="gray" 
          />
        </TouchableOpacity>
      </View>

      <TouchableOpacity style={styles.button} onPress={handleReset}>
        <Text style={styles.buttonText}>Réinitialiser</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#012c57ff',
    justifyContent:'center',
    paddingHorizontal: 25
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    borderColor: '#ddd',
    borderWidth: 1,
    borderRadius: 8,
    backgroundColor: '#f9f9f9',
    marginBottom: 15,
    paddingHorizontal: 10
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: 16,
  },
  button: {
    backgroundColor: '#f6d70fff',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 15,
    marginBottom: 20,
  },
  buttonText: {
    color: '#012c57ff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
