import { collection, getDocs, orderBy, query, where } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import { FlatList, StyleSheet, Text, View } from 'react-native';
import { auth, db } from '../../lib/firebaseConfig';

type Order = {
  id: string;
  slot_id: string;
  items: { name: string; price: number; quantity: number }[];
  total: number;
  created_at: { seconds: number };
};

export default function OrderHistory() {
  const [orders, setOrders] = useState<Order[]>([]);
  const user = auth.currentUser;

  useEffect(() => {
    const fetchOrders = async () => {
      if (!user) return;

      try {
        const q = query(
          collection(db, 'orders'),
          where('user_id', '==', user.uid),
          orderBy('created_at', 'desc')
        );
        const snapshot = await getDocs(q);
        const data = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as Order[];
        setOrders(data);
      } catch (error) {
        console.error('❌ Error fetching orders:', error);
      }
    };

    fetchOrders();
  }, []);

  return (
    <View style={styles.container}>
      <Text style={styles.title}>📜 Your Order History</Text>

      {orders.length === 0 ? (
        <Text style={styles.empty}>No past orders found.</Text>
      ) : (
        <FlatList
          data={orders}
          keyExtractor={item => item.id}
          renderItem={({ item }) => (
            <View style={styles.card}>
              <Text style={styles.slot}>Slot ID: {item.slot_id}</Text>
              {item.items.map((i, idx) => (
                <Text key={idx} style={styles.item}>
                  • {i.name} × {i.quantity} — ₹{i.price * i.quantity}
                </Text>
              ))}
              <Text style={styles.total}>Total: ₹{item.total}</Text>
              <Text style={styles.date}>
                {new Date(item.created_at.seconds * 1000).toLocaleString()}
              </Text>
            </View>
          )}
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  title: { fontSize: 24, fontWeight: 'bold', marginBottom: 20 },
  empty: { fontSize: 16, color: '#888', textAlign: 'center', marginTop: 40 },
  card: {
    padding: 15,
    marginBottom: 15,
    backgroundColor: '#f9f9f9',
    borderRadius: 10,
    borderWidth: 1,
    borderColor: '#ddd',
  },
  slot: { fontSize: 16, fontWeight: '600', marginBottom: 5 },
  item: { fontSize: 14, marginVertical: 2 },
  total: { fontSize: 16, fontWeight: 'bold', marginTop: 5 },
  date: { fontSize: 12, color: '#666', marginTop: 5 },
});