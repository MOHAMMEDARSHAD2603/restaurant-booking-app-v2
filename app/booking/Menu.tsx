import { useLocalSearchParams, useRouter } from 'expo-router';
import { collection, getDocs } from 'firebase/firestore';
import { useEffect, useState } from 'react';
import {
  Alert,
  Button,
  FlatList,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { auth, db } from '../../lib/firebaseConfig';

type MenuItem = {
  id: string;
  name: string;
  price: number;
};

type OrderItem = {
  id: string;
  name: string;
  price: number;
  quantity: number;
};

export default function Menu() {
  const router = useRouter();
  const { slotId } = useLocalSearchParams();
  const [menuItems, setMenuItems] = useState<MenuItem[]>([]);
  const [orderItems, setOrderItems] = useState<OrderItem[]>([]);
  const user = auth.currentUser;

  useEffect(() => {
    const fetchMenu = async () => {
      try {
        const snapshot = await getDocs(collection(db, 'menu_items'));
        const items = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data(),
        })) as MenuItem[];
        setMenuItems(items);
        console.log('✅ Menu items fetched:', items);
      } catch (error) {
        console.error('❌ Error fetching menu:', error);
        Alert.alert('Error', 'Failed to load menu items.');
      }
    };

    fetchMenu();
  }, []);

  const addToOrder = (item: MenuItem) => {
    setOrderItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (existing) {
        return prev.map(i =>
          i.id === item.id ? { ...i, quantity: i.quantity + 1 } : i
        );
      } else {
        return [...prev, { ...item, quantity: 1 }];
      }
    });
  };

  const total = orderItems.reduce(
    (sum, item) => sum + item.price * item.quantity,
    0
  );

  const handleConfirmOrder = () => {
    if (!user) {
      Alert.alert('Not logged in', 'Please log in before placing an order.');
      router.replace({ pathname: '../auth/Login' });
      return;
    }

    router.push({
      pathname: '/booking/OrderConfirmation',
      params: {
        items: JSON.stringify(orderItems),
        slotId: String(slotId),
        userId: user.uid,
        total: String(total),
      },
    });
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <View style={styles.container}>
        <Text style={styles.title}>🍽️ Select Your Items</Text>
        <View style={styles.divider} />

        {menuItems.length === 0 ? (
          <Text style={styles.empty}>No menu items available.</Text>
        ) : (
          <FlatList
            data={menuItems}
            keyExtractor={item => item.id}
            renderItem={({ item }) => (
              <TouchableOpacity
                style={styles.card}
                onPress={() => addToOrder(item)}
              >
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemPrice}>₹{item.price}</Text>
              </TouchableOpacity>
            )}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}

        <Text style={styles.subtitle}>🧾 Your Order:</Text>
        {orderItems.length === 0 ? (
          <Text style={styles.empty}>No items selected.</Text>
        ) : (
          orderItems.map(item => (
            <Text key={item.id} style={styles.orderItem}>
              • {item.name} × {item.quantity} — ₹{item.price * item.quantity}
            </Text>
          ))
        )}

        <Text style={styles.total}>Total: ₹{total}</Text>

        <View style={styles.button}>
          <Button
            title="CONFIRM ORDER"
            onPress={handleConfirmOrder}
            color="#007AFF"
            disabled={orderItems.length === 0}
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
  empty: { fontSize: 16, color: '#888', textAlign: 'center', marginVertical: 10 },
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
  itemName: { fontSize: 18, fontWeight: '600', color: '#333' },
  itemPrice: { fontSize: 16, color: '#666', marginTop: 4 },
  subtitle: { fontSize: 20, fontWeight: '600', marginTop: 20, marginBottom: 10 },
  orderItem: { fontSize: 16, marginVertical: 2, color: '#333' },
  total: {
    fontSize: 18,
    fontWeight: 'bold',
    marginTop: 10,
    textAlign: 'center',
    color: '#007AFF',
  },
  button: {
    marginTop: 30,
    borderRadius: 8,
    overflow: 'hidden',
  },
});