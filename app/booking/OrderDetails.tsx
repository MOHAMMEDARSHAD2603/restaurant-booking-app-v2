import { useRouter } from 'expo-router';
import { deleteDoc, doc, getDoc } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
    ActivityIndicator,
    Alert,
    Button,
    SafeAreaView,
    StyleSheet,
    Text,
    View,
} from 'react-native';
import { db } from '../../lib/firebaseConfig';

export default function OrderDetails({ route }: any) {
  const router = useRouter();
  const { orderId } = route.params;
  const [order, setOrder] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const docRef = doc(db, 'orders', orderId);
        const snapshot = await getDoc(docRef);
        if (snapshot.exists()) {
          setOrder({ id: snapshot.id, ...snapshot.data() });
        } else {
          Alert.alert('Order not found');
          router.replace('/booking/SlotSelector');
        }
      } catch (error) {
        console.error('❌ Error fetching order:', error);
        Alert.alert('Error', 'Failed to load order.');
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, []);

  const canCancelOrder = (scheduledTime: string) => {
    const now = new Date();
    const scheduled = new Date(scheduledTime);
    const diffMins = (scheduled.getTime() - now.getTime()) / (1000 * 60);
    return diffMins >= 30;
  };

  const handleCancel = async () => {
    try {
      await deleteDoc(doc(db, 'orders', order.id));
      Alert.alert('Order Cancelled', 'Your order has been successfully cancelled.');
      router.replace('/booking/SlotSelector');
    } catch (error) {
      console.error('❌ Cancel error:', error);
      Alert.alert('Error', 'Failed to cancel order.');
    }
  };

  if (loading) {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ActivityIndicator size="large" color="#007AFF" />
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>🧾 Order Details</Text>
        <View style={styles.divider} />

        {order.items.map((item: any) => (
          <Text key={item.id} style={styles.item}>
            • {item.name} × {item.quantity} — ₹{item.price * item.quantity}
          </Text>
        ))}

        <Text style={styles.total}>Total: ₹{order.total}</Text>

        <Text style={styles.slot}>Slot Time: {new Date(order.scheduledTime).toLocaleString()}</Text>

        {canCancelOrder(order.scheduledTime) ? (
          <View style={styles.button}>
            <Button title="Cancel Order" onPress={handleCancel} color="red" />
          </View>
        ) : (
          <Text style={styles.notice}>
            ❌ Cancellation not allowed within 30 minutes of slot time.
          </Text>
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
  item: { fontSize: 16, marginVertical: 4, color: '#333' },
  total: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
    color: '#007AFF',
  },
  slot: {
    fontSize: 16,
    marginTop: 10,
    color: '#666',
  },
  button: {
    marginTop: 30,
    borderRadius: 8,
    overflow: 'hidden',
  },
  notice: {
    marginTop: 30,
    textAlign: 'center',
    color: 'gray',
    fontSize: 16,
  },
});