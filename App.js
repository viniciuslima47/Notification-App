import React, { useState, useEffect } from 'react';

import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  SafeAreaView,
  StatusBar,
  Platform,
  Alert,
} from 'react-native';

import { Ionicons } from '@expo/vector-icons';
import * as Notifications from 'expo-notifications';
import * as Device from 'expo-device';
import Constants from 'expo-constants';

Notifications.setNotificationHandler({
  handleNotification: async () => ({
    shouldShowAlert: true,
    shouldPlaySound: true,
    shouldSetBadge: false,
  }),
});

export default function App() {

  const [token, setToken] = useState('');
  const [titulo, setTitulo] = useState('');
  const [mensagem, setMensagem] = useState('');
  const [erro, setErro] = useState('');

  useEffect(() => {
    obterToken();
  }, []);

  async function obterToken() {

    try {

      if (!Device.isDevice) {
        setErro(
          'As notificações push precisam ser testadas em um dispositivo físico.'
        );
        return;
      }

      const { status: existingStatus } =
        await Notifications.getPermissionsAsync();

      let finalStatus = existingStatus;


      if (existingStatus !== 'granted') {

        const { status } =
          await Notifications.requestPermissionsAsync();

        finalStatus = status;
      }

      if (finalStatus !== 'granted') {

        setErro(
          'Permissão para notificações não concedida.'
        );
        return;
      }

      const projectId =
        Constants.expoConfig?.extra?.eas?.projectId;


      if (!projectId) {

        setErro(
          'Project ID não encontrado. Configure o EAS no projeto.'
        );

        return;
      }

      if (Platform.OS === 'android') {

        await Notifications.setNotificationChannelAsync(
          'default',
          {
            name: 'default',
            importance: Notifications.AndroidImportance.MAX,
            vibrationPattern: [0, 250, 250, 250],
          }
        );
      }

      const pushToken =
        await Notifications.getExpoPushTokenAsync({
          projectId: projectId,
        });

      setToken(pushToken.data);

      console.log('EXPO PUSH TOKEN:');
      console.log(pushToken.data);
      setErro('');
    } catch (error) {
      console.log('Erro ao obter token:', error);
      setErro(
        'Não foi possível obter o Expo Push Token.'
      );
    }
  }

  async function enviarNotificacao() {

    if (!token) {
      Alert.alert(
        'Atenção',
        'Nenhum Expo Push Token encontrado.'
      );
      return;
    }

    if (!mensagem.trim()) {
      Alert.alert(
        'Atenção',
        'Digite uma mensagem.'
      );
      return;
    }

    try {

      const resposta = await fetch(
        'https://exp.host/--/api/v2/push/send',
        {
          method: 'POST',

          headers: {
            Accept: 'application/json',
            'Accept-Encoding': 'gzip, deflate',
            'Content-Type': 'application/json',
          },

          body: JSON.stringify({
            to: token,
            sound: 'default',
            title: titulo || 'Nova notificação',
            body: mensagem,
            data: {
              origem: 'painel',
            },

          }),
        }
      );

      const resultado =
        await resposta.json();

      console.log('Resposta da API:');
      console.log(resultado);

      if (resultado.data?.status === 'error') {

        Alert.alert(
          'Erro',
          resultado.data.message ||
          'Erro ao enviar a notificação.'
        );

        return;
      }

      Alert.alert(
        'Sucesso',
        'Notificação enviada!'
      );

      setTitulo('');
      setMensagem('');

    } catch (error) {

      console.log('Erro:', error);

      Alert.alert(
        'Erro',
        'Não foi possível enviar a notificação.'
      );
    }
  }

  return (
    <SafeAreaView style={styles.container}>

      <StatusBar
        barStyle="light-content"
        backgroundColor="#2F55C7"
      />

      <View style={styles.header}>

        <Text style={styles.headerTitle}>
          Enviar Notificação
        </Text>

      </View>

      <View style={styles.content}>

        <Text style={styles.label}>
          Token:
        </Text>

        <View style={styles.tokenContainer}>

          <Text
            selectable
            style={styles.token}
          >
            {token || 'Nenhum token encontrado'}
          </Text>

          {token ? (
            <Ionicons
              name="copy-outline"
              size={20}
              color="#777"
            />
          ) : null}

        </View>

        {erro ? (
          <>
            <Text style={styles.label}>
              Erro:
            </Text>
          
            <Text style={styles.erro}>
              {erro}
            </Text>
          </>

        ) : null}

        <Text
          style={[
            styles.label,
            styles.titleLabel
          ]}
        >
          Título
        </Text>

        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Ex: Promoção Especial"
            placeholderTextColor="#A5A8AE"
            value={titulo}
            onChangeText={setTitulo}
          />
              
        </View>
        <Text style={styles.description}>
          Título que aparecerá na notificação.
        </Text>

        <Text
          style={[
            styles.label,
            styles.messageLabel
          ]}
        >
          Mensagem
        </Text>

        <View style={styles.messageContainer}>
          <TextInput
            style={styles.messageInput}
            placeholder="Digite sua mensagem..."
            placeholderTextColor="#A5A8AE"
            value={mensagem}
            onChangeText={setMensagem}
            multiline
            textAlignVertical="top"
          />
        </View>

        <Text style={styles.description}>
          Mensagem que será enviada na notificação.
        </Text>

        <TouchableOpacity
          style={styles.button}

          activeOpacity={0.8}

          onPress={enviarNotificacao}
        >
          <Ionicons
            name="send"
            size={20}
            color="#FFFFFF"
          />

          <Text style={styles.buttonText}>
            Enviar Notificação
          </Text>
        </TouchableOpacity>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({

  container: {
    flex: 1,
    backgroundColor: '#FFFFFF',
  },

  header: {
    height: 65,
    backgroundColor: '#2F55C7',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({
      android: {
        elevation: 4,
      },

      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.15,
        shadowRadius: 3,
      },
    }),
  },

  headerTitle: {
    color: '#FFFFFF',
    fontSize: 17,
    fontWeight: '700',
  },

  content: {
    flex: 1,
    paddingHorizontal: 27,
    paddingTop: 23,
  },

  label: {
    fontSize: 13,
    fontWeight: '700',
    color: '#252A31',
    marginBottom: 8,
  },

  tokenContainer: {
    minHeight: 44,
    borderWidth: 1,
    borderColor: '#D8DADF',
    borderRadius: 6,
    paddingHorizontal: 12,
    paddingVertical: 10,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F9F9FA',
    marginBottom: 8,
  },

  token: {
    flex: 1,
    fontSize: 12,
    color: '#444',
    marginRight: 8,
  },

  erro: {
    color: '#D32F2F',
    fontSize: 12,
    marginBottom: 5,
  },

  titleLabel: {
    marginTop: 25,
  },

  inputContainer: {
    height: 44,
    borderWidth: 1,
    borderColor: '#D8DADF',
    borderRadius: 6,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#FFFFFF',
  },

  input: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 13,
    fontSize: 13,
    color: '#333333',
  },

  description: {
    fontSize: 11,
    color: '#747A83',
    lineHeight: 16,
    marginTop: 8,
  },

  messageLabel: {
    marginTop: 25,
  },

  messageContainer: {
    height: 198,
    borderWidth: 1,
    borderColor: '#D8DADF',
    borderRadius: 6,
    backgroundColor: '#FFFFFF',
  },


  messageInput: {
    flex: 1,
    paddingHorizontal: 13,
    paddingTop: 12,
    fontSize: 13,
    color: '#333333',
  },


  /* BOTÃO */

  button: {
    height: 48,
    backgroundColor: '#2F55C7',
    borderRadius: 6,
    marginTop: 34,
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    ...Platform.select({

      android: {
        elevation: 2,
      },

      ios: {
        shadowColor: '#000',
        shadowOffset: {
          width: 0,
          height: 2,
        },
        shadowOpacity: 0.12,
        shadowRadius: 3,
      },

    }),
  },


  buttonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '700',
    marginLeft: 12,
  },

});
