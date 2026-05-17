import { useState, useEffect } from 'react';
import { collection, doc, setDoc, updateDoc, deleteDoc, onSnapshot } from 'firebase/firestore';
import { db } from '../firebase';

export function useFirebaseSync() {
  const [orders, setOrders] = useState([]);
  const [accounts, setAccounts] = useState([]);

  /* ── Real-time listeners ── */
  useEffect(() => {
    const unsubOrders = onSnapshot(collection(db, 'orders'), (snapshot) => {
      setOrders(snapshot.docs.map(d => ({ id: d.id, ...d.data() })));
    });

    const unsubAccounts = onSnapshot(collection(db, 'accounts'), (snapshot) => {
      setAccounts(snapshot.docs.map(d => ({ username: d.id, ...d.data() })));
    });

    return () => {
      unsubOrders();
      unsubAccounts();
    };
  }, []);

  /* ── Order operations ── */

  const submitOrder = async (newOrder, clientName) => {
    const orderData = {
      ...newOrder,
      clientName,
      status: 'pending',
      assignedTo: null,
      createdAt: Date.now(),
    };
    await setDoc(doc(db, 'orders', String(Date.now())), orderData);
  };

  const updateOrderTasks = async (orderId, updatedTasks) => {
    await updateDoc(doc(db, 'orders', String(orderId)), { tasks: updatedTasks });
  };

  // Closes an order and auto-assigns the next pending order to currentUser
  const closeOrder = async (orderId, currentUser) => {
    await updateDoc(doc(db, 'orders', String(orderId)), { status: 'closed' });
    const nextPending = orders.find(
      (o) => o.status === 'pending' && String(o.id) !== String(orderId)
    );
    if (nextPending && currentUser) {
      await updateDoc(doc(db, 'orders', String(nextPending.id)), {
        status: 'assigned',
        assignedTo: currentUser,
      });
    }
  };

  const deleteOrder = async (orderId) => {
    await deleteDoc(doc(db, 'orders', String(orderId)));
  };

  const sendMessage = async (orderId, sender, text) => {
    const currentOrder = orders.find(o => String(o.id) === String(orderId));
    if (!currentOrder) return;
    const messages = currentOrder.messages || [];
    await updateDoc(doc(db, 'orders', String(orderId)), {
      messages: [...messages, { sender, text, timestamp: Date.now() }],
    });
  };

  /* ── Account operations ── */

  const addAccount = async (username, accountData) => {
    await setDoc(doc(db, 'accounts', username), accountData);
  };

  const updateAccountRole = async (username, newRole) => {
    await updateDoc(doc(db, 'accounts', username), { role: newRole });
  };

  const deleteAccount = async (username) => {
    await deleteDoc(doc(db, 'accounts', username));
  };

  /* ── Auto-assign helper ──
     Assigns the first pending order to `username`.
     Pass excludeId to skip an order that was just closed.  */
  const assignPendingOrder = async (username, excludeId = null) => {
    const firstPending = orders.find(
      (o) => o.status === 'pending' && (!excludeId || String(o.id) !== String(excludeId))
    );
    if (firstPending) {
      await updateDoc(doc(db, 'orders', String(firstPending.id)), {
        status: 'assigned',
        assignedTo: username,
      });
    }
  };

  /* ── Migration ── */

  const migrateData = async () => {
    const localOrders = JSON.parse(localStorage.getItem('orders')) || [];
    const localAccounts = JSON.parse(localStorage.getItem('accounts')) || [];

    for (const account of localAccounts) {
      if (account.username !== 'admin') {
        const { username, ...rest } = account;
        await setDoc(doc(db, 'accounts', username), rest);
      }
    }
    for (const order of localOrders) {
      await setDoc(doc(db, 'orders', String(order.id)), order);
    }

    localStorage.removeItem('orders');
    localStorage.removeItem('accounts');
  };

  return {
    // state
    orders,
    accounts,
    // order ops
    submitOrder,
    updateOrderTasks,
    closeOrder,
    deleteOrder,
    sendMessage,
    // account ops
    addAccount,
    updateAccountRole,
    deleteAccount,
    // helpers
    assignPendingOrder,
    migrateData,
  };
}
