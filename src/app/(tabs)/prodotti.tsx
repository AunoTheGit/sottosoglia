import { router } from 'expo-router';
import { Alert, Pressable, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, Card, Empty, SectionTitle, s } from '../../components/ui';
import { useApp } from '../../lib/AppState';

export default function ProductsScreen() {
  const { data, update } = useApp();

  const setThreshold = (id: string, txt: string) => {
    const v = parseFloat(txt.replace(',', '.'));
    update((d) => ({ ...d, products: d.products.map((p) => (p.id === id ? { ...p, threshold: Number.isNaN(v) ? null : v } : p)) }));
  };
  const remove = (id: string, name: string) =>
    Alert.alert('Rimuovere il prodotto?', name, [
      { text: 'Annulla', style: 'cancel' },
      { text: 'Rimuovi', style: 'destructive', onPress: () => update((d) => ({ ...d, products: d.products.filter((p) => p.id !== id) })) },
    ]);

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
      <View style={{ gap: 8 }}>
        <Button title="📷  Scansiona il codice a barre" kind="green" onPress={() => router.push('/scan')} />
        <Button title="＋  Aggiungi a mano" kind="ghost" onPress={() => router.push('/prodotto')} />
      </View>

      <SectionTitle>Preferiti ({data.products.length})</SectionTitle>
      {data.products.length === 0 ? (
        <Empty>Nessun prodotto. Scansiona il codice a barre o aggiungilo a mano.</Empty>
      ) : (
        data.products.map((p) => (
          <Card key={p.id}>
            <View style={s.row}>
              <Pressable style={s.grow} onPress={() => router.push({ pathname: '/prodotto', params: { id: p.id } })}>
                <Text style={s.title}>{p.name}</Text>
                <Text style={s.sub}>{[p.brand, p.size].filter(Boolean).join(' · ') || 'tocca per modificare'}</Text>
                {p.ean ? <Text style={[s.sub, { fontFamily: 'monospace', fontSize: 11 }]}>EAN {p.ean}</Text> : null}
              </Pressable>
              <View style={{ alignItems: 'flex-end' }}>
                <Text style={s.sub}>avvisami sotto</Text>
                <TextInput
                  key={`${p.id}-${p.threshold}`}
                  style={[s.input, { width: 86, textAlign: 'right', paddingVertical: 6 }]}
                  keyboardType="decimal-pad"
                  defaultValue={p.threshold != null ? String(p.threshold).replace('.', ',') : ''}
                  placeholder="€"
                  onEndEditing={(e) => setThreshold(p.id, e.nativeEvent.text)}
                />
              </View>
              <Text onPress={() => remove(p.id, p.name)} style={{ color: '#999', fontSize: 18, paddingHorizontal: 4 }}>
                ✕
              </Text>
            </View>
          </Card>
        ))
      )}
      <Text style={[s.note, { marginTop: 8 }]}>
        Il prodotto viene riconosciuto nei volantini dalle parole del nome (es. “Rotoloni Regina”) e dal formato (es. “4 rotoli”, “500 g”). Scrivili come compaiono sulla confezione.
      </Text>
    </ScrollView>
  );
}
