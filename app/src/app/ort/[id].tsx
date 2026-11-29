import { useLocalSearchParams } from 'expo-router';
import { Platform, Text, View } from 'react-native';
import MapView, { Marker } from 'react-native-maps';
import { img, useData } from '../../lib/data';
import { Btn, DetailShell, Fact, Kicker, openRoute, openWeb, share, Title } from '../../lib/detail';
import { C, F, R } from '../../lib/theme';
import { Empty, s } from '../../lib/ui';

function MiniMap({ lat, lon }: { lat: number; lon: number }) {
  if (Platform.OS !== 'ios') return null; // Android: Google Maps braucht einen API-Schlüssel, bis dahin Route-Knopf
  return (
    <MapView
      style={{ height: 170, borderRadius: R }}
      pointerEvents="none"
      initialRegion={{ latitude: lat, longitude: lon, latitudeDelta: 0.03, longitudeDelta: 0.04 }}>
      <Marker coordinate={{ latitude: lat, longitude: lon }} pinColor={C.red} />
    </MapView>
  );
}

export default function Ort() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useData();

  const b = data.beaches.find((x) => x.id === id);
  if (b) {
    return (
      <DetailShell id={b.id} photo={img(b.img)} alt={b.name}>
        <Kicker>Strand an der {b.side}küste</Kicker>
        <Title>{b.name}</Title>
        <Text style={s.body}>{b.text}</Text>
        <Text style={{ fontFamily: F.medium, fontSize: 15, color: C.stoneInk }}>{b.tags.join(' · ')}</Text>
        <MiniMap lat={b.lat} lon={b.lon} />
        <View style={{ flexDirection: 'row', gap: 10 }}>
          <Btn primary label="Route" icon="route" onPress={() => openRoute(b.name, b.lat, b.lon)} />
          <Btn label="Teilen" icon="share" onPress={() => share(`${b.name} auf Fehmarn`, `https://www.google.com/maps/search/?api=1&query=${b.lat},${b.lon}`)} />
        </View>
      </DetailShell>
    );
  }

  const p = data.places.find((x) => x.id === id);
  if (!p) return <Empty back title="Nicht gefunden" text="Dieser Eintrag ist nicht mehr in der Liste." />;
  return (
    <DetailShell id={p.id} photo={img(p.img)} alt={p.name} credit={p.credit}>
      <Kicker>{p.cat}</Kicker>
      <Title>{p.name}</Title>
      {p.text ? <Text style={s.body}>{p.text}</Text> : null}
      <View>
        <Fact label="Wo">{p.address || p.town}</Fact>
        {p.hours ? <Fact label="Geöffnet">{p.hours}</Fact> : null}
        {p.price ? <Fact label="Preis">{p.price}</Fact> : null}
        {p.season ? <Fact label="Saison">{p.season}</Fact> : null}
      </View>
      {p.lat != null && p.lon != null ? <MiniMap lat={p.lat} lon={p.lon} /> : null}
      <View style={{ flexDirection: 'row', gap: 10 }}>
        {p.url ? <Btn primary label="Website" icon="web" onPress={() => openWeb(p.url)} /> : null}
        <Btn label="Route" icon="route" onPress={() => openRoute(p.name, p.lat, p.lon, `${p.name}, ${p.address || p.town}`)} />
        <Btn label="" icon="share" onPress={() => share(p.name, p.url)} />
      </View>
      <Text style={[s.body, { fontSize: 14, color: C.muted }]}>Öffnungszeiten und Preise ohne Gewähr, im Zweifel auf der Website prüfen.</Text>
    </DetailShell>
  );
}
