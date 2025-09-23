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
        const items = snapshot.docs.map(doc => {
          const data = doc.data();
          return {
            id: doc.id,
            name: data.name || 'Unnamed',
            price: data.price || 0,
          };
        });
        setMenuItems(items);
        console.log('✅ Menu items fetched:', items);
      } catch (error) {
        console.error('❌ Error fetching menu:', error);
        Alert.alert('Error', 'Failed to load menu items.');
      }
    };

    fetchMenu();
  }, []);

  const increaseItem = (item: MenuItem) => {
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

  const decreaseItem = (item: MenuItem) => {
    setOrderItems(prev => {
      const existing = prev.find(i => i.id === item.id);
      if (!existing) return prev;
      if (existing.quantity === 1) {
        return prev.filter(i => i.id !== item.id);
      } else {
        return prev.map(i =>
          i.id === item.id ? { ...i, quantity: i.quantity - 1 } : i
        );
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

    if (orderItems.length === 0) {
      Alert.alert('No items selected', 'Please select at least one item.');
      return;
    }

    console.log('🧪 Sending orderItems:', orderItems);

    router.push({
      pathname: '/booking/OrderConfirmation',
      params: {
        items: encodeURIComponent(JSON.stringify(orderItems)),
        slotId: String(slotId),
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
            renderItem={({ item }) => {
              const selected = orderItems.find(i => i.id === item.id);
              return (
                <View style={styles.card}>
                  <View style={styles.row}>
                    <View style={styles.itemInfo}>
                      <Text style={styles.itemName}>{item.name}</Text>
                      <Text style={styles.itemPrice}>₹{item.price}</Text>
                    </View>
                    <View style={styles.controls}>
                      <TouchableOpacity
                        style={styles.controlButton}
                        onPress={() => decreaseItem(item)}
                        disabled={!selected}
                      >
                        <Text style={styles.controlText}>−</Text>
                      </TouchableOpacity>
                      <Text style={styles.quantityText}>
                        {selected ? selected.quantity : 0}
                      </Text>
                      <TouchableOpacity
                        style={styles.controlButton}
                        onPress={() => increaseItem(item)}
                      >
                        <Text style={styles.controlText}>+</Text>
                      </TouchableOpacity>
                    </View>
                  </View>
                </View>
              );
            }}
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
            disabled={!user || orderItems.length === 0}
          />
        </View>
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: '#f2f2f2' },
  container: { flex: 1, padding: 20 },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    color: '#007AFF',
    marginBottom: 10,
  },
  divider: { height: 1, backgroundColor: '#ddd', marginBottom: 10 },
  empty: {
    fontSize: 16,
    color: '#888',
    textAlign: 'center',
    marginVertical: 10,
  },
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
  row: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  itemInfo: {
    flexShrink: 1,
  },
  itemName: { fontSize: 18, fontWeight: '600', color: '#333' },
  itemPrice: { fontSize: 16, color: '#666', marginTop: 4 },
  controls: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  controlButton: {
    backgroundColor: '#007AFF',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 6,
  },
  controlText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: 'bold',
  },
  quantityText: {
    marginHorizontal: 12,
    fontSize: 16,
    fontWeight: '600',
    color: '#333',
  },
  subtitle: {
    fontSize: 20,
    fontWeight: '600',
    marginTop: 20,
    marginBottom: 10,
  },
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