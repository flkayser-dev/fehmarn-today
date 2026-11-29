import { useLocalSearchParams } from 'expo-router';
import { Text, View } from 'react-native';
import { img, longDate, timeLabel, useData } from '../../lib/data';
import { Btn, DetailShell, Fact, Kicker, openRoute, openWeb, share, Title } from '../../lib/detail';
import { C, F } from '../../lib/theme';
import { Empty, EventRow, s } from '../../lib/ui';

export default function Termin() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { data } = useData();
  const e = data.events.find((x) => x.id === id);
  if (!e) return <Empty back title="Termin nicht gefunden" text="Der Termin ist vorbei oder wurde geändert." />;
  const same = data.events.filter((x) => x.date === e.date && x.id !== e.id && x.fehmarn === e.fehmarn).slice(0, 5);

  return (
    <DetailShell id={e.id} photo={img(e.img)} alt={e.alt}>
      <Kicker>{e.cat}</Kicker>
      <Title>{e.title}</Title>
      <View>
        <Fact label="Wann">{longDate(e.date)}, {timeLabel(e.time)}</Fact>
        <Fact label="Wo">{e.town}{e.fehmarn && e.town !== 'Fehmarn' ? ' (Fehmarn)' : ''}</Fact>
        {e.free ? <Fact label="Eintritt">frei</Fact> : null}
        <Fact label="Quelle">{e.source}</Fact>
      </View>
      <Text style={[s.body, { fontSize: 14, color: C.muted }]}>
        Alle Angaben ohne Gewähr. Uhrzeit und Ort am besten kurz bei der Quelle prüfen.
      </Text>
      <View style={{ flexDirection: 'row', gap: 10 }}>
        <Btn primary label="Zur Quelle" icon="web" onPress={() => openWeb(e.url)} />
        <Btn label="Route" icon="route" onPress={() => openRoute(e.town, null, null, `${e.town}${e.fehmarn ? ', Fehmarn' : ', Ostholstein'}`)} />
        <Btn label="" icon="share" onPress={() => share(`${e.title}, ${longDate(e.date)}, ${timeLabel(e.time)}, ${e.town}`, e.url)} />
      </View>
      {same.length ? (
        <View style={{ marginHorizontal: -16, marginTop: 12 }}>
          <Text style={{ fontFamily: F.display, fontSize: 20, color: C.ink, textTransform: 'uppercase', paddingHorizontal: 16, paddingBottom: 4 }}>
            Am selben Tag {e.fehmarn ? 'auf Fehmarn' : 'in der Nähe'}
          </Text>
          {same.map((x) => <EventRow key={x.id} e={x} />)}
        </View>
      ) : null}
    </DetailShell>
  );
}
