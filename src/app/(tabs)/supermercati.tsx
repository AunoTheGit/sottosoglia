import * as Location from 'expo-location';
import { useState } from 'react';
import { ActivityIndicator, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, C, Card, Empty, SectionTitle, s } from '../../components/ui';
import { useApp } from '../../lib/AppState';
import { nearbySupermarkets } from '../../lib/services';
import { newId } from '../../lib/storage';
import type { Store } from '../../lib/types';

const RADII = [1, 2, 3, 5, 10];
const km = (n?: number) => (n == null ? '' : n < 1 ? `${Math.round(n * 1000)} m` : `${n.toFixed(1).replace('.', ',')} km`);

export default function StoresScreen() {
  const { data, update } = useApp();
  const [radius, setRadius] = useState(3);
  const [nearby, setNearby] = useState<Store[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>();
  const [chain, setChain] = useState('');
  const [address, setAddress] = useState('');

  const isFav = (id: string) => data.favoriteStores.some((x) => x.id === id);
  const toggle = (st: Store) =>
    update((d) => ({ ...d, favoriteStores: isFav(st.id) ? d.favoriteStores.filter((x) => x.id !== st.id) : [...d.favoriteStores, st] }));

  const search = async (r = radius) => {
    setError(undefined);
    setLoading(true);
    try {
      const perm = await Location.requestForegroundPermissionsAsync();
      if (!perm.granted) throw new Error('Senza la posizione non posso cercare i supermercati vicini. Puoi aggiungerli a mano qui sotto.');
      const pos = await Location.getCurrentPositionAsync({ accuracy: Location.Accuracy.Balanced });
      setNearby(await nearbySupermarkets(pos.coords.latitude, pos.coords.longitude, r));
    } catch (e) {
      setError(e instanceof Error ? e.message : String(e));
    } finally {
      setLoading(false);
    }
  };

  const addManual = () => {
    if (!chain.trim()) return;
    const st: Store = { id: newId('manual'), chain: chain.trim(), address: address.trim() || undefined };
    update((d) => ({ ...d, favoriteStores: [...d.favoriteStores, st] }));
    setChain('');
    setAddress('');
  };

  const Row = ({ st }: { st: Store }) => (
    <Card>
      <View style={s.row}>
        <View style={s.grow}>
          <Text style={s.title}>{st.chain}</Text>
          <Text style={s.sub}>{[st.address, km(st.distanceKm)].filter(Boolean).join(' · ') || 'indirizzo non indicato'}</Text>
        </View>
        <Pressable onPress={() => toggle(st)} hitSlop={10}>
          <Text style={{ fontSize: 26, color: isFav(st.id) ? C.star : '#c9c6bc' }}>{isFav(st.id) ? '★' : '☆'}</Text>
        </Pressable>
      </View>
    </Card>
  );

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <SectionTitle>⭐ I miei supermercati ({data.favoriteStores.length})</SectionTitle>
      {data.favoriteStores.length ? data.favoriteStores.map((st) => <Row key={st.id} st={st} />) : <Empty>Nessun preferito: cerca quelli vicini e tocca la stella.</Empty>}

      <SectionTitle>📍 Nelle vicinanze</SectionTitle>
      <View style={[s.row, { gap: 6, marginBottom: 10, flexWrap: 'wrap' }]}>
        {RADII.map((r) => (
          <Pressable
            key={r}
            onPress={() => {
              setRadius(r);
              if (nearby) search(r);
            }}
            style={{ paddingHorizontal: 12, paddingVertical: 6, borderRadius: 99, borderWidth: 1, borderColor: r === radius ? C.ink : C.line, backgroundColor: r === radius ? C.ink : '#fff' }}
          >
            <Text style={{ color: r === radius ? '#fff' : C.ink, fontWeight: '500' }}>{r} km</Text>
          </Pressable>
        ))}
      </View>
      <Button title={nearby ? 'Aggiorna ricerca' : 'Cerca vicino a me'} onPress={() => search()} disabled={loading} />
      {loading && <ActivityIndicator style={{ marginTop: 14 }} />}
      {error ? <Text style={[s.sub, { color: C.warn, marginTop: 10 }]}>{error}</Text> : null}
      {nearby && !loading && (
        <View style={{ marginTop: 10 }}>
          {nearby.length ? nearby.filter((st) => !isFav(st.id)).map((st) => <Row key={st.id} st={st} />) : <Empty>Nessun supermercato trovato in {radius} km.</Empty>}
          <Text style={s.note}>Dati © OpenStreetMap. Se un negozio manca o ha il nome sbagliato, aggiungilo a mano.</Text>
        </View>
      )}

      <SectionTitle>＋ Aggiungi a mano</SectionTitle>
      <Card>
        <Text style={[s.label, { marginTop: 0 }]}>Insegna (come nel volantino)</Text>
        <TextInput style={s.input} value={chain} onChangeText={setChain} placeholder="es. Pim, Tigre, Carrefour Market" />
        <Text style={s.label}>Indirizzo</Text>
        <TextInput style={s.input} value={address} onChangeText={setAddress} placeholder="es. Via Flaminia Nuova 276" />
        <View style={{ marginTop: 12 }}>
          <Button title="Aggiungi ai preferiti" kind="green" onPress={addManual} disabled={!chain.trim()} />
        </View>
      </Card>
    </ScrollView>
  );
}
