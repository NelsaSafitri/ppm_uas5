import {
  View,
  Text,
  StyleSheet,
  FlatList,
  Pressable,
  TextInput,
  Modal,
  Alert,
  Animated,
  LayoutAnimation,
  Platform,
  UIManager,
} from 'react-native';
import { Calendar } from 'react-native-calendars';
import { Ionicons } from '@expo/vector-icons';
import { useEffect, useState, useRef } from 'react';
import * as SQLite from 'expo-sqlite';
import { Swipeable } from 'react-native-gesture-handler';

if (Platform.OS === 'android') {
  UIManager.setLayoutAnimationEnabledExperimental?.(true);
}

let db;

/* =====================
   DATABASE
===================== */
async function openDB() {
  db = await SQLite.openDatabaseAsync('meetings.db');
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS meetings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      date TEXT,
      title TEXT,
      time TEXT
    );
  `);
}

export default function Index() {
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split('T')[0]
  );
  const [meetings, setMeetings] = useState([]);
  const [modalVisible, setModalVisible] = useState(false);
  const [title, setTitle] = useState('');
  const [time, setTime] = useState('');

  useEffect(() => {
    (async () => {
      await openDB();
      loadMeetings();
    })();
  }, []);

  const loadMeetings = async () => {
    const data = await db.getAllAsync(
      'SELECT * FROM meetings ORDER BY time ASC'
    );
    setMeetings(data);
  };

  /* =====================
     ADD
  ====================== */
  const handleAddMeeting = async () => {
    if (!title || !time) {
      Alert.alert('Oops', 'Judul & waktu wajib diisi');
      return;
    }

    LayoutAnimation.easeInEaseOut();

    await db.runAsync(
      'INSERT INTO meetings (date, title, time) VALUES (?, ?, ?)',
      [selectedDate, title, time]
    );

    setTitle('');
    setTime('');
    setModalVisible(false);
    loadMeetings();
  };

  /* =====================
     DELETE
  ====================== */
  const confirmDelete = (id) => {
    Alert.alert(
      'Hapus meeting?',
      'Agenda ini akan dihapus',
      [
        { text: 'Batal', style: 'cancel' },
        {
          text: 'Hapus',
          style: 'destructive',
          onPress: async () => {
            LayoutAnimation.easeInEaseOut();
            await db.runAsync(
              'DELETE FROM meetings WHERE id = ?',
              [id]
            );
            loadMeetings();
          },
        },
      ]
    );
  };

  const filteredMeetings = meetings.filter(
    (m) => m.date === selectedDate
  );

  /* =====================
     SWIPE UI
  ====================== */
  const renderRightActions = (item) => (
    <Pressable
      style={styles.swipeDelete}
      onPress={() => confirmDelete(item.id)}
    >
      <Ionicons name="trash" size={24} color="#fff" />
    </Pressable>
  );

  return (
    <View style={styles.container}>
      <Text style={styles.title}>My Meetings</Text>
      <Text style={styles.subtitle}>Manage your schedule easily</Text>

      <View style={styles.card}>
        <Calendar
          onDayPress={(day) => setSelectedDate(day.dateString)}
          markedDates={{
            [selectedDate]: {
              selected: true,
              selectedColor: '#F472B6',
            },
          }}
        />
      </View>

      <View style={styles.meetingSection}>
        <Text style={styles.meetingTitle}>
          Meetings on {selectedDate}
        </Text>

        {filteredMeetings.length === 0 ? (
          <Text style={styles.emptyText}>No meetings scheduled</Text>
        ) : (
          <FlatList
            data={filteredMeetings}
            keyExtractor={(item) => item.id.toString()}
            renderItem={({ item }) => (
              <Swipeable
                renderRightActions={() => renderRightActions(item)}
              >
                <View style={styles.meetingCard}>
                  <View>
                    <Text style={styles.meetingName}>{item.title}</Text>
                    <Text style={styles.meetingTime}>{item.time}</Text>
                  </View>
                </View>
              </Swipeable>
            )}
          />
        )}
      </View>

      <Pressable style={styles.fab} onPress={() => setModalVisible(true)}>
        <Ionicons name="add" size={28} color="#fff" />
      </Pressable>

      {/* MODAL */}
      <Modal visible={modalVisible} transparent animationType="slide">
        <View style={styles.modalOverlay}>
          <View style={styles.modalCard}>
            <Text style={styles.modalTitle}>Add Meeting</Text>

            <TextInput
              placeholder="Meeting title"
              style={styles.modalInput}
              value={title}
              onChangeText={setTitle}
            />

            <TextInput
              placeholder="Time (e.g. 10:00)"
              style={styles.modalInput}
              value={time}
              onChangeText={setTime}
            />

            <Pressable style={styles.modalButton} onPress={handleAddMeeting}>
              <Text style={styles.modalButtonText}>Save</Text>
            </Pressable>

            <Pressable onPress={() => setModalVisible(false)}>
              <Text style={styles.cancelText}>Cancel</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

/* =====================
   STYLES
===================== */
const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#FFF5F7' },
  title: { fontSize: 28, fontWeight: '700' },
  subtitle: { color: '#9CA3AF', marginBottom: 16 },
  card: { backgroundColor: '#fff', borderRadius: 24, padding: 16 },
  meetingSection: { marginTop: 24, flex: 1 },
  meetingTitle: { fontWeight: '600', marginBottom: 12 },
  meetingCard: {
    backgroundColor: '#fff',
    borderRadius: 18,
    padding: 16,
    marginBottom: 12,
  },
  meetingName: { fontWeight: '600' },
  meetingTime: { color: '#9CA3AF' },
  emptyText: { textAlign: 'center', color: '#9CA3AF' },
  fab: {
    position: 'absolute',
    right: 24,
    bottom: 24,
    backgroundColor: '#F472B6',
    width: 60,
    height: 60,
    borderRadius: 30,
    justifyContent: 'center',
    alignItems: 'center',
  },
  swipeDelete: {
    backgroundColor: '#EF4444',
    justifyContent: 'center',
    alignItems: 'center',
    width: 80,
    borderRadius: 18,
    marginBottom: 12,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.3)',
    justifyContent: 'flex-end',
  },
  modalCard: {
    backgroundColor: '#fff',
    padding: 24,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
  },
  modalTitle: { fontSize: 18, fontWeight: '600', marginBottom: 16 },
  modalInput: {
    borderWidth: 1,
    borderColor: '#FBCFE8',
    borderRadius: 14,
    padding: 14,
    marginBottom: 12,
  },
  modalButton: {
    backgroundColor: '#F472B6',
    padding: 16,
    borderRadius: 16,
    alignItems: 'center',
  },
  modalButtonText: { color: '#fff', fontWeight: '600' },
  cancelText: {
    textAlign: 'center',
    color: '#9CA3AF',
    marginTop: 12,
  },
});
