import { CameraView, useCameraPermissions, type BarcodeScanningResult } from 'expo-camera';
import { router } from 'expo-router';
import { useRef, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { Button, C, s } from '../components/ui';
import { useApp } from '../lib/AppState';
import { lookupBarcode } from '../lib/services';

export default function ScanScreen() {
  const [permission, requestPermission] = useCameraPermissions();
  const [busy, setBusy] = useState(false);
  const handled = useRef(false);
  const { data } = useApp();

  if (!permission) return <View style={s.screen} />;
  if (!permission.granted) {
    return (
      <View style={[s.screen, { padding: 20, justifyContent: 'center', gap: 12 }]}>
        <Text style={[s.title, { textAlign: 'center' }]}>Serve la fotocamera per leggere il codice a barre.</Text>
        <Button title="Consenti fotocamera" kind="green" onPress={requestPermission} />
        <Button title="Aggiungi a mano" kind="ghost" onPress={() => router.replace('/prodotto')} />
      </View>
    );
  }

  const onScan = async (r: BarcodeScanningResult) => {
    if (handled.current) return;
    handled.current = true;
    const ean = r.data;
    const existing = data.products.find((p) => p.ean === ean);
    if (existing) {
      router.replace({ pathname: '/prodotto', params: { id: existing.id } });
      return;
    }
    setBusy(true);
    let info = null;
    try {
      info = await lookupBarcode(ean);
    } catch {
      // senza rete si compila a mano
    }
    router.replace({ pathname: '/prodotto', params: { ean, name: info?.name ?? '', brand: info?.brand ?? '', size: info?.size ?? '' } });
  };

  return (
    <View style={{ flex: 1, backgroundColor: '#000' }}>
      <CameraView
        style={StyleSheet.absoluteFill}
        facing="back"
        barcodeScannerSettings={{ barcodeTypes: ['ean13', 'ean8', 'upc_a', 'upc_e'] }}
        onBarcodeScanned={busy ? undefined : onScan}
      />
      <View style={st.frame} pointerEvents="none" />
      <View style={st.bottom}>{busy ? <ActivityIndicator color="#fff" /> : <Text style={st.hint}>Inquadra il codice a barre del prodotto</Text>}</View>
    </View>
  );
}

const st = StyleSheet.create({
  frame: { position: 'absolute', left: '12%', right: '12%', top: '35%', height: 150, borderWidth: 3, borderColor: C.soft, borderRadius: 16 },
  bottom: { position: 'absolute', left: 0, right: 0, bottom: 60, alignItems: 'center' },
  hint: { color: '#fff', fontSize: 16, fontWeight: '600', backgroundColor: 'rgba(0,0,0,.45)', paddingHorizontal: 14, paddingVertical: 8, borderRadius: 99, overflow: 'hidden' },
});
