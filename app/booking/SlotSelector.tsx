import { useRouter } from 'expo-router';
import { signOut } from 'firebase/auth';
import { collection, getDocs } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Button,
  FlatList,
  Pressable,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { auth, db } from '../../lib/firebaseConfig';

type Slot = {
  id: string;
  date: string;
  time: string;
  capacity: number;
  available: boolean;
};

export default function SlotSelector() {
  const router = useRouter();
  const [slots, setSlots] = useState<Slot[]>([]);
  const [loading, setLoading] = useState(true);
  const user = auth.currentUser;

  useEffect(() => {
    const fetchSlots = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'slots'));
        const data = snapshot.docs.map(doc => {
          const slotData = doc.data() as Omit<Slot, 'id'>;
          return { ...slotData, id: doc.id };
        });
        setSlots(data);
      } catch (error) {
        console.error('❌ Error fetching slots:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchSlots();
  }, []);

  const handleSelect = (slotId: string) => {
    router.push({
      pathname: '/booking/Menu',
      params: { slotId },
    });
  };

  const handleLogout = async () => {
    await signOut(auth);
    router.replace({ pathname: '../auth/Login' });
  };

  const goToOrderHistory = () => {
    router.push('/booking/OrderHistory');
  };

  const goToAdminDashboard = () => {
    router.push('/admin/AdminDashboard');
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>📅 Select a Time Slot</Text>
        <View style={styles.divider} />
        {user && <Text style={styles.user}>Logged in as: {user.email}</Text>}

        {loading ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : slots.length === 0 ? (
          <Text style={styles.empty}>No slots available right now. Please check back soon! 🙏</Text>
        ) : (
          <FlatList
            data={slots}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <Pressable
                onPress={() => handleSelect(item.id)}
                style={({ pressed }) => [
                  styles.card,
                  { backgroundColor: pressed ? '#e0e0e0' : '#ffffff' },
                ]}
              >
                <Text style={styles.slotText}>
                  📅 {item.date} — ⏰ {item.time}
                </Text>
                <Text style={styles.subText}>
                  Capacity: {item.capacity} | {item.available ? '✅ Available' : '❌ Full'}
                </Text>
              </Pressable>
            )}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}

        <View style={styles.buttonGroup}>
          <View style={styles.button}>
            <Button title="View Order History" onPress={goToOrderHistory} color="#007AFF" />
          </View>
          <View style={styles.button}>
            <Button title="Admin Dashboard" onPress={goToAdminDashboard} color="#5856D6" />
          </View>
          <View style={styles.button}>
            <Button title="Logout" onPress={handleLogout} color="#FF3B30" />
          </View>
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f2f2f2' },
  container: { flex: 1, padding: 20 },
  title: { fontSize: 26, fontWeight: 'bold', color: '#007AFF', marginBottom: 10 },
  divider: { height: 1, backgroundColor: '#ddd', marginBottom: 10 },
  user: { fontSize: 14, color: '#555', marginBottom: 20 },
  empty: { fontSize: 16, color: '#888', textAlign: 'center', marginTop: 40 },
  card: {
    padding: 16,
    marginBottom: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  slotText: { fontSize: 18, fontWeight: '600', color: '#333', marginBottom: 4 },
  subText: { fontSize: 14, color: '#666' },
  buttonGroup: { marginTop: 30, gap: 12 },
  button: { borderRadius: 8, overflow: 'hidden' },
});