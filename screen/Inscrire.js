import React, { useState } from 'react';
import { 
  StatusBar, 
  StyleSheet, 
  Text, 
  View, 
  Image, 
  TextInput, 
  TouchableOpacity, 
  Alert, 
  KeyboardAvoidingView, 
  Platform, 
  ScrollView 
} from 'react-native';
import image from '../assets/image.png'; 
import AsyncStorage from '@react-native-async-storage/async-storage';
import { MaterialIcons } from '@expo/vector-icons'; // <-- ajouter pour l'icône œil

export default function Inscrire({ navigation }) {
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [code, setCode] = useState('');
  const [step, setStep] = useState('form'); // 'form' | 'verify'
  const [showPassword, setShowPassword] = useState(false); // <-- state pour œil

  const validatePassword = (pwd) => {
    const regex = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).{8,}$/;
    return regex.test(pwd);
  };

 const [loadingRequest, setLoadingRequest] = useState(false); // état pour bloquer le bouton

const handleRequestVerification = async () => {
  if (loadingRequest) return; // si déjà en cours, ignorer

  // Vérifier si tous les champs sont remplis
  if (!firstName || !lastName || !email || !password) {
    Alert.alert("Erreur", "Veuillez remplir tous les champs");
    return;
  }

  // Vérifier format email
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    Alert.alert("Erreur", "Veuillez entrer un email valide");
    return;
  }

  if (!validatePassword(password)) {
    Alert.alert(
      "Mot de passe invalide",
      "Votre mot de passe doit contenir au moins 6 caractères, une majuscule, une minuscule, un chiffre et un caractère spécial."
    );
    return;
  }

  setLoadingRequest(true); // désactiver bouton

  try {
    const res = await fetch('http://192.168.1.66/stage/appcevital-js/screen/request_verification.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ firstName, lastName, email, password })
    });

    const data = await res.json();
    if (data.status === 'pending') {
      Alert.alert('Code envoyé', 'Vérifiez votre boîte mail.');
      await AsyncStorage.setItem('password', data.password);
      setStep('verify');
    } else {
      Alert.alert('Erreur', data.message);
    }
  } catch (err) {
    Alert.alert("Erreur", "Impossible de contacter le serveur");
  } finally {
    setLoadingRequest(false); // réactiver bouton après réponse
  }
};


 const [loadingVerify, setLoadingVerify] = useState(false); // état pour bouton Vérifier
const handleVerifyCode = async () => {
  if (loadingVerify) return; // éviter double clic

  setLoadingVerify(true);

  try {
    const password = await AsyncStorage.getItem('password');
    const res = await fetch('http://192.168.1.66/stage/appcevital-js/screen/confirm_verification.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, code, password })
    });

    const data = await res.json();
    if (data.status === 'success') {
      await AsyncStorage.setItem('firstName', firstName);
      await AsyncStorage.setItem('lastName', lastName);
      await AsyncStorage.setItem('nom_complet', data.username);
      await AsyncStorage.setItem('password', data.password);

      Alert.alert(
        "Inscription réussie",
        "Votre compte a été créé avec succès. Veuillez attendre quelque minute pour que l'administrateur vous attribue un rôle et une direction , puis connectez-vous.",
        [
          {
            text: "OK",
            onPress: () => {
              setFirstName('');
              setLastName('');
              setEmail('');
              setPassword('');
              setCode('');
              setStep('form');
              navigation.navigate('Login');
            }
          }
        ]
      );
    } else {
      Alert.alert('Erreur', data.message);
    }
  } catch (err) {
    Alert.alert("Erreur", "Impossible de contacter le serveur");
  } finally {
    setLoadingVerify(false); // réactive le bouton
  }
};


  return (
    <KeyboardAvoidingView 
      style={{ flex: 1 }} 
      behavior={Platform.OS === "ios" ? "padding" : "height"}
    >
      <ScrollView 
        contentContainerStyle={{ flexGrow: 1 }} 
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          <View style={styles.logoContainer}>
            <Image source={image} style={{ width: 50, height: 50 }} />
          </View>

          <Text style={styles.welcomeText}>Bienvenue</Text>

          <View style={styles.formContainer}>
            {step === 'form' ? (
              <>
                <View style={styles.rowContainer}>
                  <TextInput
                    style={[styles.input, styles.halfInput]}
                    placeholder="Nom"
                    placeholderTextColor="#999"
                    value={lastName}
                    onChangeText={setLastName}
                  />
                  <TextInput
                    style={[styles.input, styles.halfInput, { marginLeft: 10 }]}
                    placeholder="Prénom"
                    placeholderTextColor="#999"
                    value={firstName}
                    onChangeText={setFirstName}
                  />
                </View>

                <TextInput
                  style={styles.input}
                  placeholder="Email"
                  placeholderTextColor="#999"
                  autoCapitalize="none"
                  keyboardType="email-address"
                  value={email}
                  onChangeText={setEmail}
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

               <TouchableOpacity 
  onPress={handleRequestVerification} 
  style={[styles.SignButton, loadingRequest && { opacity: 0.6 }]}
  disabled={loadingRequest} // désactive le clic
>
  <Text style={styles.SignButtonText}>
    {loadingRequest ? "Envoi en cours..." : "Valider Email"}
  </Text>
</TouchableOpacity>

              </>
            ) : (
              <>
                <TextInput
                  style={styles.input}
                  placeholder="Code reçu"
                  value={code}
                  onChangeText={setCode}
                  keyboardType="numeric"
                />

                <TouchableOpacity 
  onPress={handleVerifyCode} 
  style={[styles.SignButton, loadingVerify && { opacity: 0.6 }]}
  disabled={loadingVerify}
>
  <Text style={styles.SignButtonText}>
    {loadingVerify ? "Vérification..." : "Vérifier et S'inscrire"}
  </Text>
</TouchableOpacity>

              </>
            )}
          </View>

          <StatusBar style="auto" />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#012c57ff',
    paddingHorizontal: 25,
    paddingTop: 100,
  },
  logoContainer: {
    alignItems: 'center',
    marginBottom: 30,
  },
  welcomeText: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#f6d70fff',
    marginBottom: 60,
    textAlign: 'center',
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
  SignButton: {
    backgroundColor: '#f6d70fff',
    height: 50,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 20,
    marginBottom: 20,
  },
  SignButtonText: {
    color: '#012c57ff',
    fontSize: 16,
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
