import { useRouter } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  Button,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { db } from '../../lib/firebaseConfig';

type Order = {
  id: string;
  slot_id: string;
  items: { name: string; price: number; quantity: number }[];
  total: number;
  created_at: { seconds: number };
  status?: string;
};

export default function AdminDashboard() {
  const router = useRouter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'orders'));
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Order[];
        setOrders(data);
      } catch (error) {
        console.error('❌ Error fetching orders:', error);
        Alert.alert('Error', 'Failed to load orders.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (timestamp: { seconds: number }) => {
    const date = new Date(timestamp.seconds * 1000);
    return date.toLocaleString('en-IN', {
      dateStyle: 'short',
      timeStyle: 'short',
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>📊 Admin Dashboard</Text>
        <View style={styles.divider} />

        {loading ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : orders.length === 0 ? (
          <Text style={styles.empty}>No orders found. 📭</Text>
        ) : (
          <FlatList
            data={orders}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <View style={styles.card}>
                <Text style={styles.slot}>🕒 Slot: {item.slot_id}</Text>
                <Text style={styles.total}>💰 Total: ₹{item.total}</Text>
                <View style={styles.items}>
                  {item.items.map((i, idx) => (
                    <Text key={idx} style={styles.item}>
                      • {i.name} × {i.quantity} — ₹{i.price * i.quantity}
                    </Text>
                  ))}
                </View>
                <Text style={styles.timestamp}>🗓️ {formatDate(item.created_at)}</Text>
                <Text
                  style={{
                    color: item.status === 'cancelled' ? '#FF3B30' : '#28A745',
                    fontWeight: '600',
                    marginTop: 6,
                  }}
                >
                  Status: {item.status === 'cancelled' ? '❌ Cancelled' : '✅ Active'}
                </Text>
              </View>
            )}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}

        <View style={styles.button}>
          <Button
            title="Back to Slot Selector"
            onPress={() => router.replace('/booking/SlotSelector')}
            color="#007AFF"
          />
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
  empty: { fontSize: 16, color: '#888', textAlign: 'center', marginTop: 40 },
  card: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: '#fff',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
    shadowColor: '#000',
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  slot: { fontSize: 16, fontWeight: '600', marginBottom: 4, color: '#333' },
  total: { fontSize: 16, fontWeight: '500', marginBottom: 6, color: '#007AFF' },
  items: { marginBottom: 6 },
  item: { fontSize: 14, color: '#444', marginVertical: 2 },
  timestamp: { fontSize: 12, color: '#666', textAlign: 'right' },
  button: { marginTop: 20, borderRadius: 8, overflow: 'hidden' },
});