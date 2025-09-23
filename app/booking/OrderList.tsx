import { useRouter } from 'expo-router';
import { collection, getDocs, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    SafeAreaView,
    StyleSheet,
    Text,
    TouchableOpacity,
    View,
} from 'react-native';
import { auth, db } from '../../lib/firebaseConfig';

export default function OrdersList() {
  const router = useRouter();
  const [orders, setOrders] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [userId, setUserId] = useState<string | null>(null);

  useEffect(() => {
    const fetchOrders = async () => {
      const user = auth.currentUser;
      if (!user) {
        console.warn('⚠️ No user logged in');
        return;
      }

      const uid = user.uid;
      setUserId(uid);
      console.log('🔍 Logged-in UID:', uid);

      try {
        const q = query(collection(db, 'orders'), where('user_id', '==', uid));
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        }));
        setOrders(data);
      } catch (error) {
        console.error('❌ Error fetching orders:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  const formatDate = (timestamp: any) => {
    if (!timestamp?.seconds) return 'N/A';
    return new Date(timestamp.seconds * 1000).toLocaleString();
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'canceled':
        return '#FF3B30'; // red
      case 'confirmed':
        return '#34C759'; // green
      default:
        return '#888'; // gray
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>📦 Your Orders</Text>
        <View style={styles.divider} />

        {userId && (
          <Text style={styles.uid}>Logged in as: {userId}</Text>
        )}

        {loading ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : orders.length === 0 ? (
          <Text style={styles.empty}>No orders found.</Text>
        ) : (
          orders.map(order => (
            <View key={order.id} style={styles.card}>
              <Text style={styles.item}>Slot: {order.slot_id}</Text>
              <Text style={styles.item}>Total: ₹{order.total}</Text>
              <Text style={styles.item}>
                Scheduled: {formatDate(order.scheduled_time)}
              </Text>
              <Text style={[styles.status, { color: getStatusColor(order.status) }]}>
                Status: {order.status || 'unknown'}
              </Text>
              <TouchableOpacity
                style={styles.button}
                onPress={() =>
                  router.push({
                    pathname: '/booking/OrderDetails',
                    params: { orderId: order.id },
                  })
                }
              >
                <Text style={styles.buttonText}>View Details</Text>
              </TouchableOpacity>
            </View>
          ))
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#fff' },
  container: { flex: 1, padding: 20 },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 10,
  },
  divider: { height: 1, backgroundColor: '#ddd', marginBottom: 10 },
  uid: {
    fontSize: 12,
    color: '#888',
    marginBottom: 10,
    textAlign: 'center',
  },
  empty: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginTop: 20,
  },
  card: {
    padding: 16,
    marginBottom: 12,
    backgroundColor: '#f9f9f9',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  item: { fontSize: 16, marginBottom: 4, color: '#333' },
  status: {
    fontSize: 16,
    fontWeight: '600',
    marginTop: 6,
  },
  button: {
    marginTop: 10,
    backgroundColor: '#007AFF',
    paddingVertical: 8,
    borderRadius: 6,
  },
  buttonText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '600',
  },
});