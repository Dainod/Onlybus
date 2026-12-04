// components/maps/StopTimelineItem.tsx
import { View, Text, StyleSheet } from 'react-native';

interface StopTimelineItemProps {
  name: string;
  isNext: boolean; // true = parada actual/siguiente (círculo relleno azul)
  isLast: boolean; // true = última parada (sin línea hacia abajo)
}

export function StopTimelineItem({ name, isNext, isLast }: StopTimelineItemProps) {
  return (
    <View style={styles.row}>
      <View style={styles.timelineColumn}>
        <View style={isNext ? styles.dotActive : styles.dotInactive}>
          {isNext && <View style={styles.dotActiveCenter} />}
        </View>
        {!isLast && <View style={styles.line} />}
      </View>
      <View style={styles.content}>
        <Text style={isNext ? styles.nameActive : styles.nameInactive}>{name}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: {
    flexDirection: 'row',
    gap: 16,
  },
  timelineColumn: {
    alignItems: 'center',
    width: 24,
  },
  dotActive: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 4,
    borderColor: '#1763E0',
    backgroundColor: 'white',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dotActiveCenter: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#1763E0',
  },
  dotInactive: {
    width: 24,
    height: 24,
    borderRadius: 12,
    borderWidth: 2,
    borderColor: '#d1d5db',
    backgroundColor: 'white',
  },
  line: {
    width: 2,
    flex: 1,
    backgroundColor: '#d1d5db',
    marginVertical: 2,
  },
  content: {
    flex: 1,
    paddingBottom: 24,
  },
  nameActive: {
    fontSize: 17,
    fontWeight: '700',
    color: '#202124',
  },
  nameInactive: {
    fontSize: 17,
    fontWeight: '500',
    color: '#202124',
  },
});