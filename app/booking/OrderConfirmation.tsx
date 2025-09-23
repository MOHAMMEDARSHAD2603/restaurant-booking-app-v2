import { useLocalSearchParams, useRouter } from 'expo-router';
import { addDoc, collection, Timestamp } from 'firebase/firestore';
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
import { auth, db } from '../../lib/firebaseConfig';

type OrderItem = {
  name: string;
  price: number;
  quantity: number;
};

export default function OrderConfirmation() {
  const router = useRouter();
  const { items, slotId } = useLocalSearchParams();
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    let parsed: OrderItem[] = [];

    try {
      const decoded = decodeURIComponent(items as string);
      parsed = decoded ? JSON.parse(decoded) : [];
      console.log('🧪 Parsed items:', parsed);
    } catch (error) {
      console.error('❌ Failed to parse items:', error);
      Alert.alert('Error', 'Invalid order data.');
      setLoading(false);
      return;
    }

    if (!Array.isArray(parsed) || parsed.length === 0) {
      Alert.alert('Error', 'No valid items found.');
      setLoading(false);
      return;
    }

    setOrderItems(parsed);

    const saveOrder = async () => {
      const user = auth.currentUser;
      if (!user) {
        Alert.alert('Not logged in', 'Please log in before placing an order.');
        router.replace('/auth/Login');
        return;
      }

      const selectedSlotId = typeof slotId === 'string' ? slotId : 'unassigned';
      const scheduledTime = new Date();
      scheduledTime.setMinutes(scheduledTime.getMinutes() + 45);

      try {
        await addDoc(collection(db, 'orders'), {
          user_id: user.uid,
          slot_id: selectedSlotId,
          items: parsed,
          total: parsed.reduce((sum, item) => sum + item.price * item.quantity, 0),
          created_at: Timestamp.now(),
          scheduled_time: Timestamp.fromDate(scheduledTime),
          status: 'confirmed',
        });

        console.log('✅ Order saved to Firebase');
        setSuccess(true);
      } catch (error) {
        console.error('❌ Error saving order:', error);
        Alert.alert('Error', 'Failed to save your order.');
      } finally {
        setLoading(false);
      }
    };

    saveOrder();
  }, []);

  const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        {loading ? (
          <ActivityIndicator size="large" color="#007AFF" />
        ) : success ? (
          <>
            <Text style={styles.title}>✅ Order Confirmed!</Text>
            <Text style={styles.subtitle}>Your Preordered Items:</Text>

            {orderItems.map((item, index) => (
              <Text key={index} style={styles.item}>
                • {item.name} × {item.quantity} — ₹{item.price * item.quantity}
              </Text>
            ))}

            <Text style={styles.total}>Total: ₹{total}</Text>
            <Text style={styles.thankYou}>Thank you for using FoodSlot 🙌</Text>

            <View style={styles.button}>
              <Button
                title="NEW ORDER"
                onPress={() => router.replace('/booking/SlotSelector')}
                color="#007AFF"
              />
            </View>
          </>
        ) : (
          <Text style={styles.item}>Something went wrong. Please try again.</Text>
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f2f2f2' },
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 20,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 10,
    textAlign: 'center',
    color: '#333',
  },
  item: {
    fontSize: 16,
    marginVertical: 4,
    textAlign: 'center',
    color: '#444',
  },
  total: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 12,
    textAlign: 'center',
    color: '#007AFF',
  },
  thankYou: {
    marginTop: 20,
    fontSize: 16,
    textAlign: 'center',
    color: '#666',
  },
  button: {
    marginTop: 30,
    borderRadius: 8,
    overflow: 'hidden',
    alignSelf: 'center',
    width: '60%',
  },
});