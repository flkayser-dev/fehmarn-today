import Constants from 'expo-constants';
import { router } from 'expo-router';
import { Pressable, ScrollView, Text, View } from 'react-native';
import { longDate, SITE, useData } from '../lib/data';
import { openWeb } from '../lib/detail';
import { C, F } from '../lib/theme';
import { s, Wordmark } from '../lib/ui';

function Row({ label, url }: { label: string; url: string }) {
  return (
    <Pressable
      onPress={() => openWeb(url)}
      accessibilityRole="link"
      style={({ pressed }) => [{ paddingVertical: 16, borderTopWidth: 1, borderTopColor: C.rule }, pressed && { opacity: 0.6 }]}>
      <Text style={{ fontFamily: F.semi, fontSize: 17, color: C.ink }}>{label}</Text>
    </Pressable>
  );
}

export default function Info() {
  const { data } = useData();
  return (
    <ScrollView style={{ flex: 1, backgroundColor: C.paper }} contentContainerStyle={{ padding: 20, paddingBottom: 48 }}>
      <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
        <Wordmark />
        <Pressable onPress={() => router.back()} hitSlop={12} accessibilityRole="button">
          <Text style={{ fontFamily: F.semi, fontSize: 16, color: C.red }}>Fertig</Text>
        </Pressable>
      </View>
      <Text style={[s.body, { marginTop: 24 }]}>
        Alle Termine auf Fehmarn und rund um die Insel an einem Ort, dazu Strände, Ausflüge, Ausgehen und Tipps für Regentage. Die Termine
        sammeln wir jeden Tag aus öffentlichen Veranstaltungskalendern.
      </Text>
      <Text style={{ fontFamily: F.medium, fontSize: 14, color: C.muted, marginTop: 12 }}>
        Datenstand: {longDate(data.generated.slice(0, 10))}  ·  Version {Constants.expoConfig?.version ?? '1.0.0'}
      </Text>
      <View style={{ marginTop: 28 }}>
        <Row label="Termin melden" url={`${SITE}#melden`} />
        <Row label="Website fehmarntoday.de" url={SITE} />
        <Row label="Fotos und Quellen" url={SITE} />
        <Row label="Impressum" url={`${SITE}impressum.html`} />
        <Row label="Datenschutz" url={`${SITE}datenschutz.html`} />
        <Row label="Nutzungsbedingungen" url={`${SITE}nutzungsbedingungen.html`} />
      </View>
      <Text style={{ fontFamily: F.body, fontSize: 13, color: C.muted, marginTop: 24, lineHeight: 19 }}>
        Die App speichert deine Merkliste nur auf deinem Gerät. Es gibt kein Konto und kein Tracking. Kartendaten: Apple Karten bzw. Google Maps.
      </Text>
    </ScrollView>
  );
}
