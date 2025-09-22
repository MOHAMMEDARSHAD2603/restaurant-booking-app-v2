import { useRouter } from 'expo-router';
import { Button, StyleSheet, Text, View } from 'react-native';

export default function Index() {
  const router = useRouter();

  const handleBooking = () => {
    router.push('/booking/SlotSelector');
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>🍽️ Welcome to FoodSlot</Text>
      <Text style={styles.subtitle}>Book your meal slot & preorder with ease</Text>

      <View style={styles.button}>
        <Button title="Book a Slot" onPress={handleBooking} color="#007AFF" />
      </View>

      <View style={styles.footer}>
        <Text style={styles.footerText}>Powered by FoodSlot © 2025</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f2f2f2',
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 10,
  },
  subtitle: {
    fontSize: 16,
    color: '#555',
    textAlign: 'center',
    marginBottom: 30,
  },
  button: {
    width: '60%',
    borderRadius: 8,
    overflow: 'hidden',
  },
  footer: {
    position: 'absolute',
    bottom: 30,
    alignItems: 'center',
  },
  footerText: {
    fontSize: 12,
    color: '#888',
  },
});