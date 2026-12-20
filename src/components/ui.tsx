import type { ReactNode } from 'react';
import { Pressable, StyleSheet, Text, View, type StyleProp, type ViewStyle } from 'react-native';

export const C = {
  bg: '#f6f5f1',
  card: '#ffffff',
  ink: '#1d1d1b',
  mute: '#6b6a65',
  line: '#e4e2db',
  accent: '#1f7a4d',
  soft: '#e3f1e9',
  warn: '#b5541b',
  warnSoft: '#fbeee4',
  star: '#e0a100',
};

export function Card({ children, highlight, style }: { children: ReactNode; highlight?: boolean; style?: StyleProp<ViewStyle> }) {
  return <View style={[s.card, highlight && s.hit, style]}>{children}</View>;
}

export function Button({ title, onPress, kind = 'dark', disabled }: { title: string; onPress: () => void; kind?: 'dark' | 'green' | 'ghost'; disabled?: boolean }) {
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [s.btn, kind === 'green' && s.btnGreen, kind === 'ghost' && s.btnGhost, (pressed || disabled) && { opacity: 0.6 }]}
    >
      <Text style={[s.btnText, kind === 'ghost' && { color: C.ink }]}>{title}</Text>
    </Pressable>
  );
}

export function Badge({ text, kind = 'neutral' }: { text: string; kind?: 'ok' | 'no' | 'neutral' }) {
  return (
    <View style={[s.badge, kind === 'ok' && { backgroundColor: C.accent }, kind === 'no' && { backgroundColor: C.warnSoft }]}>
      <Text style={[s.badgeText, kind === 'ok' && { color: '#fff' }, kind === 'no' && { color: C.warn }]}>{text}</Text>
    </View>
  );
}

export function SectionTitle({ children }: { children: ReactNode }) {
  return <Text style={s.section}>{children}</Text>;
}

export function Empty({ children }: { children: ReactNode }) {
  return <Text style={s.empty}>{children}</Text>;
}

export const s = StyleSheet.create({
  screen: { flex: 1, backgroundColor: C.bg },
  content: { padding: 14, paddingBottom: 40 },
  card: { backgroundColor: C.card, borderColor: C.line, borderWidth: 1, borderRadius: 14, padding: 13, marginBottom: 9 },
  hit: { backgroundColor: C.soft, borderColor: '#b9dcc8' },
  row: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  grow: { flex: 1, minWidth: 0 },
  title: { fontSize: 15, fontWeight: '600', color: C.ink },
  sub: { fontSize: 13, color: C.mute, marginTop: 2 },
  price: { fontSize: 20, fontWeight: '700', color: C.accent },
  input: { borderWidth: 1, borderColor: C.line, borderRadius: 10, backgroundColor: '#fff', paddingHorizontal: 10, paddingVertical: 10, fontSize: 15, color: C.ink },
  label: { fontSize: 12, color: C.mute, marginTop: 10, marginBottom: 4 },
  btn: { backgroundColor: C.ink, borderRadius: 11, paddingVertical: 12, paddingHorizontal: 14, alignItems: 'center' },
  btnGreen: { backgroundColor: C.accent },
  btnGhost: { backgroundColor: '#fff', borderWidth: 1, borderColor: C.line },
  btnText: { color: '#fff', fontWeight: '600', fontSize: 15 },
  badge: { backgroundColor: C.line, borderRadius: 99, paddingHorizontal: 7, paddingVertical: 2, marginRight: 4, alignSelf: 'flex-start' },
  badgeText: { fontSize: 11, fontWeight: '600', color: C.mute },
  section: { fontSize: 12, letterSpacing: 0.8, textTransform: 'uppercase', color: C.mute, marginTop: 18, marginBottom: 8, marginHorizontal: 2 },
  empty: { textAlign: 'center', color: C.mute, paddingVertical: 24, paddingHorizontal: 10, lineHeight: 20 },
  note: { fontSize: 12, color: C.mute, lineHeight: 17 },
});
