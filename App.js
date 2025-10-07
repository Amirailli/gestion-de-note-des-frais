import React from 'react';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import Login from './screen/Login';
import Inscrire from './screen/Inscrire';
import Accueil from './screen/Accueil';
import ScanEcran from './screen/ScanEcran';
import Encours from './screen/Encours';
import Oublier_password from './screen/Oublier_password';
import réinitialiser from './screen/réinitialiser';
import ApprobateuAccueil from './screen/ApprobateuAccueil';
import LesDemandes from './screen/LesDemandes';
import DetailBon from './screen/DetailBon';
import ComptableAccueil from './screen/ComptableAccueil';
import LesDemandestraite from './screen/LesDemandestraite';
import DetailBoncomptable from './screen/DetailBoncomptable';
import DeatilBondemandeur from './screen/DeatilBondemandeur';
import Finale from './screen/Finale';
import Demandes from './screen/Demandes';
const Stack = createNativeStackNavigator();

export default function App() {
  return (
    <NavigationContainer>
      <Stack.Navigator initialRouteName="Login">
        <Stack.Screen name="Login" component={Login} options={{headerShown: false}} />
        <Stack.Screen name="Inscrire" component={Inscrire} />
        <Stack.Screen name="Oublier_password" component={Oublier_password} />
        <Stack.Screen name="réinitialiser" component={réinitialiser} />
        <Stack.Screen name="Accueil" component={Accueil} />
        <Stack.Screen name="ApprobateuAccueil" component={ApprobateuAccueil} />
        <Stack.Screen name="ScanEcran" component={ScanEcran} />
        <Stack.Screen name="Encours" component={Encours} />
        <Stack.Screen name="LesDemandes" component={LesDemandes} />
        <Stack.Screen name="DetailBon" component={DetailBon} />
        <Stack.Screen name="ComptableAccueil" component={ComptableAccueil} />
        <Stack.Screen name="LesDemandestraite" component={LesDemandestraite} />
        <Stack.Screen name="DetailBoncomptable" component={DetailBoncomptable} />
        <Stack.Screen name="DeatilBondemandeur" component={DeatilBondemandeur} />
        <Stack.Screen name="Finale" component={Finale} />
        <Stack.Screen name="Demandes" component={Demandes} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
