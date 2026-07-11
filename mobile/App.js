import React, { useEffect, useState } from 'react';
import {
  SafeAreaView,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  FlatList,
  StyleSheet,
  ActivityIndicator,
} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';
import { apiLogin, apiGet } from './src/services/api';

const DEFAULT_API = 'http://127.0.0.1:5700';

export default function App() {
  const [apiBase, setApiBase] = useState(DEFAULT_API);
  const [email, setEmail] = useState('nurse@hospitai.tn');
  const [password, setPassword] = useState('HospitAI2026!');
  const [token, setToken] = useState(null);
  const [user, setUser] = useState(null);
  const [patients, setPatients] = useState([]);
  const [alerts, setAlerts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    (async () => {
      const t = await AsyncStorage.getItem('token');
      const u = await AsyncStorage.getItem('user');
      const base = await AsyncStorage.getItem('apiBase');
      if (base) setApiBase(base);
      if (t && u) {
        setToken(t);
        setUser(JSON.parse(u));
      }
    })();
  }, []);

  useEffect(() => {
    if (!token) return;
    refresh();
    const id = setInterval(refresh, 8000);
    return () => clearInterval(id);
  }, [token, apiBase]);

  async function refresh() {
    try {
      const [p, a] = await Promise.all([
        apiGet(apiBase, '/api/v1/patients', token),
        apiGet(apiBase, '/api/v1/alerts', token),
      ]);
      setPatients(p);
      setAlerts(a.filter((x) => !x.acknowledged).slice(0, 8));
    } catch (e) {
      setError(e.message);
    }
  }

  async function login() {
    setLoading(true);
    setError('');
    try {
      await AsyncStorage.setItem('apiBase', apiBase);
      const res = await apiLogin(apiBase, email, password);
      await AsyncStorage.setItem('token', res.token);
      await AsyncStorage.setItem('user', JSON.stringify(res.user));
      setToken(res.token);
      setUser(res.user);
    } catch (e) {
      setError(e.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  }

  async function logout() {
    await AsyncStorage.multiRemove(['token', 'user']);
    setToken(null);
    setUser(null);
  }

  if (!token) {
    return (
      <SafeAreaView style={styles.root}>
        <StatusBar style="light" />
        <Text style={styles.brand}>HospitAI Mobile</Text>
        <Text style={styles.sub}>React Native · JWT · patients & alertes</Text>
        <TextInput style={styles.input} value={apiBase} onChangeText={setApiBase} placeholder="API URL" placeholderTextColor="#64748b" />
        <TextInput style={styles.input} value={email} onChangeText={setEmail} autoCapitalize="none" placeholderTextColor="#64748b" />
        <TextInput style={styles.input} value={password} onChangeText={setPassword} secureTextEntry placeholderTextColor="#64748b" />
        {!!error && <Text style={styles.err}>{error}</Text>}
        <TouchableOpacity style={styles.btn} onPress={login} disabled={loading}>
          {loading ? <ActivityIndicator color="#042f2e" /> : <Text style={styles.btnText}>Connexion</Text>}
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <StatusBar style="light" />
      <View style={styles.header}>
        <View>
          <Text style={styles.brand}>HospitAI</Text>
          <Text style={styles.sub}>{user?.name} · {user?.role}</Text>
        </View>
        <TouchableOpacity onPress={logout}><Text style={styles.link}>Sortir</Text></TouchableOpacity>
      </View>

      <Text style={styles.section}>Alertes</Text>
      <FlatList
        data={alerts}
        keyExtractor={(item) => String(item._id)}
        ListEmptyComponent={<Text style={styles.sub}>Aucune alerte ouverte</Text>}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.sev}>{item.severity}</Text>
            <Text style={styles.msg}>{item.message}</Text>
          </View>
        )}
      />

      <Text style={styles.section}>Patients</Text>
      <FlatList
        data={patients}
        keyExtractor={(item) => item.code}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <Text style={styles.msg}>{item.code} — {item.firstName} {item.lastName}</Text>
            <Text style={styles.sub}>{item.room} · {item.status} · SpO2 {item.vitalsLatest?.spo2 ?? '—'}%</Text>
          </View>
        )}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#07111f', padding: 16 },
  brand: { color: '#e2e8f0', fontSize: 28, fontWeight: '800' },
  sub: { color: '#94a3b8', marginTop: 4, marginBottom: 8 },
  input: {
    backgroundColor: '#0f172a',
    borderColor: '#334155',
    borderWidth: 1,
    borderRadius: 12,
    color: '#e2e8f0',
    padding: 12,
    marginBottom: 10,
  },
  btn: { backgroundColor: '#14b8a6', borderRadius: 12, padding: 14, alignItems: 'center' },
  btnText: { color: '#042f2e', fontWeight: '800' },
  err: { color: '#fca5a5', marginBottom: 8 },
  header: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  link: { color: '#5eead4', fontWeight: '700' },
  section: { color: '#e2e8f0', fontSize: 18, fontWeight: '700', marginTop: 10, marginBottom: 6 },
  card: { backgroundColor: '#0f172a', borderRadius: 12, padding: 12, marginBottom: 8, borderColor: '#334155', borderWidth: 1 },
  sev: { color: '#fcd34d', fontWeight: '700', textTransform: 'uppercase', fontSize: 12 },
  msg: { color: '#e2e8f0', marginTop: 4 },
});
