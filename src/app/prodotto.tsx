// Aggiungi o modifica un prodotto preferito (si apre dopo la scansione o da "Aggiungi a mano").
import { router, useLocalSearchParams } from 'expo-router';
import { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, Text, TextInput, View } from 'react-native';
import { Button, s } from '../components/ui';
import { useApp } from '../lib/AppState';
import { newId } from '../lib/storage';

type Params = { id?: string; ean?: string; name?: string; brand?: string; size?: string };

export default function ProductForm() {
  const params = useLocalSearchParams<Params>();
  const { data, update } = useApp();
  const existing = params.id ? data.products.find((p) => p.id === params.id) : undefined;

  const [name, setName] = useState(existing?.name ?? params.name ?? '');
  const [brand, setBrand] = useState(existing?.brand ?? params.brand ?? '');
  const [size, setSize] = useState(existing?.size ?? params.size ?? '');
  const [ean, setEan] = useState(existing?.ean ?? params.ean ?? '');
  const [threshold, setThreshold] = useState(existing?.threshold != null ? String(existing.threshold).replace('.', ',') : '');

  const fromScan = !existing && !!params.ean;
  const found = fromScan && !!params.name;

  const save = () => {
    if (!name.trim()) return;
    const v = parseFloat(threshold.replace(',', '.'));
    const p = {
      id: existing?.id ?? newId('p'),
      name: name.trim(),
      brand: brand.trim() || undefined,
      size: size.trim() || undefined,
      ean: ean.trim() || undefined,
      threshold: Number.isNaN(v) ? null : v,
    };
    update((d) => ({ ...d, products: existing ? d.products.map((x) => (x.id === p.id ? p : x)) : [...d.products, p] }));
    router.back();
  };

  return (
    <KeyboardAvoidingView style={s.screen} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
      <ScrollView contentContainerStyle={s.content} keyboardShouldPersistTaps="handled">
        {fromScan && (
          <Text style={[s.note, { marginBottom: 4 }]}>
            {found ? '✅ Prodotto trovato su Open Food Facts: controlla i dati e scegli la soglia.' : 'Codice letto, ma il prodotto non è nella banca dati: scrivi tu nome e formato.'}
          </Text>
        )}
        <Text style={s.label}>Nome</Text>
        <TextInput style={s.input} value={name} onChangeText={setName} placeholder="es. Rotoloni Regina" autoFocus={!found} />
        <Text style={s.label}>Marca</Text>
        <TextInput style={s.input} value={brand} onChangeText={setBrand} placeholder="es. Regina" />
        <View style={[s.row, { alignItems: 'flex-start' }]}>
          <View style={s.grow}>
            <Text style={s.label}>Formato</Text>
            <TextInput style={s.input} value={size} onChangeText={setSize} placeholder="es. 4 rotoli, 500 g" />
          </View>
          <View style={s.grow}>
            <Text style={s.label}>Avvisami sotto (€)</Text>
            <TextInput style={s.input} value={threshold} onChangeText={setThreshold} placeholder="es. 3,00" keyboardType="decimal-pad" autoFocus={found} />
          </View>
        </View>
        <Text style={s.label}>Codice a barre (EAN)</Text>
        <TextInput style={s.input} value={ean} onChangeText={setEan} placeholder="facoltativo" keyboardType="number-pad" />
        <View style={{ marginTop: 18, gap: 8 }}>
          <Button title={existing ? 'Salva modifiche' : 'Salva nei preferiti'} kind="green" onPress={save} disabled={!name.trim()} />
          <Button title="Annulla" kind="ghost" onPress={() => router.back()} />
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
