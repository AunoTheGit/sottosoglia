import * as BackgroundTask from 'expo-background-task';
import * as Notifications from 'expo-notifications';
import { useEffect, useState } from 'react';
import { Alert, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Card, SectionTitle, s } from '../../components/ui';
import { useApp } from '../../lib/AppState';
import { fetchFeed } from '../../lib/check';

export default function SettingsScreen() {
  const { data, update, refresh, checking } = useApp();
  const [url, setUrl] = useState(data.feedUrl);
  const [bg, setBg] = useState('…');

  useEffect(() => setUrl(data.feedUrl), [data.feedUrl]);
  useEffect(() => {
    BackgroundTask.getStatusAsync()
      .then((st) => setBg(st === BackgroundTask.BackgroundTaskStatus.Available ? 'attivo (il telefono decide quando, di solito ogni qualche ora)' : 'non disponibile su questo telefono'))
      .catch(() => setBg('non disponibile'));
  }, []);

  const saveUrl = async () => {
    const u = url.trim();
    try {
      const feed = await fetchFeed(u);
      update((d) => ({ ...d, feedUrl: u, feed }));
      Alert.alert('Indirizzo salvato', `Trovate ${feed.offers.length} offerte.`);
    } catch (e) {
      Alert.alert('Non riesco a leggere il file', e instanceof Error ? e.message : String(e));
    }
  };

  const testNotification = async () => {
    const perm = await Notifications.requestPermissionsAsync();
    if (!perm.granted) {
      Alert.alert('Notifiche disattivate', 'Attivale per Sotto Soglia nelle impostazioni del telefono.');
      return;
    }
    await Notifications.scheduleNotificationAsync({
      content: { title: '🔔 Prova: Rotoloni Regina a 2,49 €', body: 'Pim, Via Flaminia Nuova 276 — sotto la tua soglia di 3,00 €' },
      trigger: null,
    });
  };

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <SectionTitle>Offerte</SectionTitle>
      <Card>
        <Text style={[s.label, { marginTop: 0 }]}>Indirizzo del file delle offerte (offers.json)</Text>
        <TextInput style={s.input} value={url} onChangeText={setUrl} placeholder="https://raw.githubusercontent.com/…/offers.json" autoCapitalize="none" autoCorrect={false} keyboardType="url" />
        <View style={{ marginTop: 10, gap: 8 }}>
          <Button title="Salva e prova" kind="green" onPress={saveUrl} disabled={!url.trim()} />
          <Button title={checking ? 'Controllo…' : 'Controlla adesso'} kind="ghost" onPress={refresh} disabled={checking || !data.feedUrl} />
        </View>
        <Text style={[s.note, { marginTop: 10 }]}>
          Il file lo aggiorna ogni mattina il raccoglitore (cartella collector del progetto). Lo stesso indirizzo va bene per te e per i tuoi amici.
        </Text>
      </Card>

      <SectionTitle>Notifiche</SectionTitle>
      <Card>
        <Text style={s.sub}>Controllo in background: {bg}</Text>
        <Text style={s.sub}>Ogni offerta ti viene notificata una volta sola. Il controllo parte anche ogni volta che apri l’app.</Text>
        <View style={{ marginTop: 10 }}>
          <Button title="Manda una notifica di prova" kind="ghost" onPress={testNotification} />
        </View>
      </Card>

      <SectionTitle>Dati</SectionTitle>
      <Card>
        <Text style={s.sub}>
          {data.products.length} prodotti · {data.favoriteStores.length} supermercati · {data.feed?.offers.length ?? 0} offerte nel file
        </Text>
        <Text style={[s.note, { marginTop: 6 }]}>Prodotti e supermercati restano salvati solo su questo telefono.</Text>
      </Card>
    </ScrollView>
  );
}
