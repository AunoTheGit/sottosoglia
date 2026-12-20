import { Link } from 'expo-router';
import { Linking, RefreshControl, ScrollView, Text, View } from 'react-native';
import { Badge, Card, Empty, SectionTitle, s } from '../../components/ui';
import { useApp } from '../../lib/AppState';
import { euro } from '../../lib/match';
import type { Match } from '../../lib/types';

const ddmm = (d?: string) => (d ? d.split('-').reverse().slice(0, 2).join('/') : '');

function OfferCard({ m }: { m: Match }) {
  return (
    <Card highlight={m.belowThreshold}>
      <View style={s.row}>
        <View style={s.grow}>
          <Text style={s.title}>
            {m.product.name} {m.product.size ? <Text style={s.sub}>{m.product.size}</Text> : null}
          </Text>
          <Text style={s.sub}>
            {m.store.chain}
            {m.store.address ? ` · ${m.store.address}` : ''}
          </Text>
          <Text style={s.sub} numberOfLines={2}>
            {m.offer.title}
          </Text>
          {(m.offer.validTo || m.offer.conditions) && (
            <Text style={s.sub}>
              {m.offer.validTo ? `Fino al ${ddmm(m.offer.validTo)}` : ''}
              {m.offer.validTo && m.offer.conditions ? ' · ' : ''}
              {m.offer.conditions ?? ''}
            </Text>
          )}
          <View style={[s.row, { marginTop: 6, gap: 0 }]}>
            <Badge text={m.belowThreshold ? 'sotto soglia' : 'sopra soglia'} kind={m.belowThreshold ? 'ok' : 'no'} />
            <Badge text={`soglia ${euro(m.product.threshold)}`} />
          </View>
          {m.offer.source ? (
            <Text style={[s.sub, { textDecorationLine: 'underline', marginTop: 6 }]} onPress={() => Linking.openURL(m.offer.source!)}>
              Apri il volantino
            </Text>
          ) : null}
        </View>
        <Text style={s.price}>{euro(m.offer.price)}</Text>
      </View>
    </Card>
  );
}

export default function OffersScreen() {
  const { data, matches, checking, refresh, lastError } = useApp();
  const hits = matches.filter((m) => m.belowThreshold);
  const others = matches.filter((m) => !m.belowThreshold);
  const setupMissing = !data.feedUrl || data.products.length === 0 || data.favoriteStores.length === 0;

  return (
    <ScrollView style={s.screen} contentContainerStyle={s.content} refreshControl={<RefreshControl refreshing={checking} onRefresh={refresh} />}>
      {setupMissing && (
        <Card>
          <Text style={s.title}>Per iniziare</Text>
          {data.products.length === 0 && <Text style={s.sub}>• Aggiungi i prodotti che compri (scheda Prodotti)</Text>}
          {data.favoriteStores.length === 0 && <Text style={s.sub}>• Scegli i tuoi supermercati (scheda Supermercati)</Text>}
          {!data.feedUrl && (
            <Text style={s.sub}>
              • Imposta l’indirizzo delle offerte in{' '}
              <Link href="/impostazioni" style={{ textDecorationLine: 'underline' }}>
                Impostazioni
              </Link>
            </Text>
          )}
        </Card>
      )}
      {lastError ? (
        <Card style={{ borderColor: '#f0c9ad' }}>
          <Text style={s.sub}>⚠️ {lastError}</Text>
        </Card>
      ) : null}

      {hits.length ? (
        hits.map((m) => <OfferCard key={m.offer.id + m.product.id} m={m} />)
      ) : (
        <Empty>Nessun tuo prodotto è sotto soglia nei tuoi supermercati.{'\n'}Quando succede ti arriva una notifica.</Empty>
      )}

      {others.length > 0 && (
        <>
          <SectionTitle>Altre offerte sui tuoi prodotti</SectionTitle>
          {others.map((m) => (
            <OfferCard key={m.offer.id + m.product.id} m={m} />
          ))}
        </>
      )}

      <Text style={[s.note, { textAlign: 'center', marginTop: 16 }]}>
        {data.lastCheck ? `Ultimo controllo: ${new Date(data.lastCheck).toLocaleString('it-IT', { dateStyle: 'short', timeStyle: 'short' })}` : 'Mai controllato'}
        {data.feed?.updatedAt ? ` · offerte aggiornate il ${new Date(data.feed.updatedAt).toLocaleDateString('it-IT')}` : ''}
        {'\n'}Trascina verso il basso per controllare ora.
      </Text>
    </ScrollView>
  );
}
