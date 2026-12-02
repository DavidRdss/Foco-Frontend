import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  SafeAreaView,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { tasksApi } from './src/api';

const COLORS = {
  background: '#F4F6FB',
  surface: '#FFFFFF',
  text: '#182230',
  muted: '#7B8797',
  primary: '#5558E8',
  primaryDark: '#4144C9',
  border: '#E7EAF1',
  green: '#15966A',
  red: '#D94C58',
  orange: '#D8892B',
};

const PRIORITIES = [
  { value: 'low', label: 'Baixa', color: '#279B79', background: '#E6F6F0' },
  { value: 'medium', label: 'Média', color: '#C17A1C', background: '#FFF3DF' },
  { value: 'high', label: 'Alta', color: '#D24B58', background: '#FDECEF' },
];

const emptyForm = { title: '', description: '', priority: 'medium' };

function priorityInfo(priority) {
  return PRIORITIES.find((item) => item.value === priority) || PRIORITIES[1];
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [filter, setFilter] = useState('all');
  const [modalVisible, setModalVisible] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');

  const loadTasks = useCallback(async (showLoader = true) => {
    if (showLoader) setLoading(true);
    setError('');
    try {
      const data = await tasksApi.list();
      setTasks(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const completedCount = tasks.filter((task) => task.completed).length;
  const pendingCount = tasks.length - completedCount;
  const progress = tasks.length ? Math.round((completedCount / tasks.length) * 100) : 0;

  const visibleTasks = useMemo(() => {
    if (filter === 'pending') return tasks.filter((task) => !task.completed);
    if (filter === 'completed') return tasks.filter((task) => task.completed);
    return tasks;
  }, [filter, tasks]);

  function openCreateModal() {
    setEditingTask(null);
    setForm(emptyForm);
    setModalVisible(true);
  }

  function openEditModal(task) {
    setEditingTask(task);
    setForm({ title: task.title, description: task.description || '', priority: task.priority });
    setModalVisible(true);
  }

  async function saveTask() {
    const title = form.title.trim();
    if (!title) {
      Alert.alert('Faltou o título', 'Escreve um nome para a tarefa antes de salvar.');
      return;
    }

    setSaving(true);
    try {
      const payload = { ...form, title, description: form.description.trim() };
      if (editingTask) {
        const updated = await tasksApi.update(editingTask._id, payload);
        setTasks((current) => current.map((task) => task._id === updated._id ? updated : task));
      } else {
        const created = await tasksApi.create(payload);
        setTasks((current) => [created, ...current]);
      }
      setModalVisible(false);
      setForm(emptyForm);
      setEditingTask(null);
    } catch (err) {
      Alert.alert('Não foi possível salvar', err.message);
    } finally {
      setSaving(false);
    }
  }

  async function toggleTask(task) {
    try {
      const updated = await tasksApi.update(task._id, { completed: !task.completed });
      setTasks((current) => current.map((item) => item._id === updated._id ? updated : item));
    } catch (err) {
      Alert.alert('Erro ao atualizar tarefa', err.message);
    }
  }

  function confirmDelete(task) {
    Alert.alert('Excluir tarefa?', `A tarefa "${task.title}" será removida permanentemente.`, [
      { text: 'Cancelar', style: 'cancel' },
      {
        text: 'Excluir',
        style: 'destructive',
        onPress: async () => {
          try {
            await tasksApi.remove(task._id);
            setTasks((current) => current.filter((item) => item._id !== task._id));
          } catch (err) {
            Alert.alert('Erro ao excluir tarefa', err.message);
          }
        },
      },
    ]);
  }

  function renderTask({ item }) {
    const priority = priorityInfo(item.priority);
    return (
      <View style={[styles.taskCard, item.completed && styles.taskCardDone]}>
        <Pressable
          accessibilityRole="checkbox"
          accessibilityState={{ checked: item.completed }}
          onPress={() => toggleTask(item)}
          style={[styles.checkButton, item.completed && styles.checkButtonDone]}
        >
          {item.completed ? <Text style={styles.checkMark}>✓</Text> : null}
        </Pressable>
        <Pressable style={styles.taskMain} onPress={() => openEditModal(item)}>
          <Text style={[styles.taskTitle, item.completed && styles.taskTitleDone]} numberOfLines={2}>
            {item.title}
          </Text>
          {!!item.description && (
            <Text style={styles.taskDescription} numberOfLines={2}>{item.description}</Text>
          )}
          <View style={styles.taskMeta}>
            <View style={[styles.priorityBadge, { backgroundColor: priority.background }]}>
              <Text style={[styles.priorityText, { color: priority.color }]}>{priority.label}</Text>
            </View>
            <Text style={styles.taskHint}>{item.completed ? 'Concluída' : 'Toque para editar'}</Text>
          </View>
        </Pressable>
        <Pressable accessibilityRole="button" accessibilityLabel="Excluir tarefa" onPress={() => confirmDelete(item)} style={styles.deleteButton}>
          <Text style={styles.deleteIcon}>×</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <SafeAreaView style={styles.safeArea}>
      <StatusBar barStyle="dark-content" backgroundColor={COLORS.background} />
      <View style={styles.container}>
        <View style={styles.header}>
          <View>
            <Text style={styles.eyebrow}>TEU ESPAÇO, TEU RITMO</Text>
            <Text style={styles.heading}>Foco<Text style={styles.headingDot}>.</Text></Text>
          </View>
          <View style={styles.avatar}><Text style={styles.avatarText}>F</Text></View>
        </View>

        <View style={styles.summaryCard}>
          <View style={styles.summaryTop}>
            <View>
              <Text style={styles.summaryLabel}>PAINEL DE HOJE</Text>
              <Text style={styles.summaryTitle}>Um passo de cada vez.</Text>
            </View>
            <View style={styles.progressCircle}>
              <Text style={styles.progressValue}>{progress}%</Text>
            </View>
          </View>
          <View style={styles.progressTrack}><View style={[styles.progressFill, { width: `${progress}%` }]} /></View>
          <View style={styles.statsRow}>
            <View><Text style={styles.statNumber}>{pendingCount}</Text><Text style={styles.statLabel}>Pendentes</Text></View>
            <View style={styles.statDivider} />
            <View><Text style={styles.statNumber}>{completedCount}</Text><Text style={styles.statLabel}>Concluídas</Text></View>
            <View style={styles.statDivider} />
            <View><Text style={styles.statNumber}>{tasks.length}</Text><Text style={styles.statLabel}>No total</Text></View>
          </View>
        </View>

        <View style={styles.sectionHeader}>
          <View><Text style={styles.sectionTitle}>Minhas tarefas</Text><Text style={styles.sectionSubtitle}>Organiza as ideias e parte pra ação.</Text></View>
          <Pressable style={styles.addButton} onPress={openCreateModal}><Text style={styles.addButtonText}>＋</Text></Pressable>
        </View>

        <View style={styles.filters}>
          {[['all', 'Todas'], ['pending', 'Pendentes'], ['completed', 'Concluídas']].map(([value, label]) => (
            <Pressable key={value} onPress={() => setFilter(value)} style={[styles.filterChip, filter === value && styles.filterChipActive]}>
              <Text style={[styles.filterText, filter === value && styles.filterTextActive]}>{label}</Text>
            </Pressable>
          ))}
        </View>

        {error ? (
          <View style={styles.errorBox}>
            <Text style={styles.errorTitle}>Não consegui carregar as tarefas.</Text>
            <Text style={styles.errorText}>{error}</Text>
            <Pressable onPress={() => loadTasks()} style={styles.retryButton}><Text style={styles.retryText}>Tentar novamente</Text></Pressable>
          </View>
        ) : loading ? (
          <View style={styles.loadingBox}><ActivityIndicator size="large" color={COLORS.primary} /><Text style={styles.loadingText}>Carregando tuas tarefas...</Text></View>
        ) : (
          <FlatList
            data={visibleTasks}
            keyExtractor={(item) => item._id}
            renderItem={renderTask}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={visibleTasks.length ? styles.listContent : styles.emptyListContent}
            refreshing={refreshing}
            onRefresh={() => { setRefreshing(true); loadTasks(false); }}
            ListEmptyComponent={(
              <View style={styles.emptyState}>
                <Text style={styles.emptyEmoji}>✦</Text>
                <Text style={styles.emptyTitle}>{filter === 'completed' ? 'Nada concluído ainda' : filter === 'pending' ? 'Tudo em dia!' : 'Tua lista está vazia'}</Text>
                <Text style={styles.emptyText}>{filter === 'pending' ? 'Não há tarefas pendentes por aqui.' : 'Adiciona tua primeira tarefa e começa a organizar o dia.'}</Text>
                {filter === 'all' && <Pressable onPress={openCreateModal} style={styles.emptyAction}><Text style={styles.emptyActionText}>Criar primeira tarefa</Text></Pressable>}
              </View>
            )}
          />
        )}
      </View>

      <Modal visible={modalVisible} animationType="slide" transparent onRequestClose={() => setModalVisible(false)}>
        <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.modalBackdrop}>
          <Pressable style={styles.modalDismissArea} onPress={() => setModalVisible(false)} />
          <View style={styles.modalCard}>
            <View style={styles.modalHandle} />
            <View style={styles.modalHeader}>
              <View><Text style={styles.modalEyebrow}>{editingTask ? 'ATUALIZA TEUS PLANOS' : 'TIRA A IDEIA DA CABEÇA'}</Text><Text style={styles.modalTitle}>{editingTask ? 'Editar tarefa' : 'Nova tarefa'}</Text></View>
              <Pressable onPress={() => setModalVisible(false)} style={styles.closeButton}><Text style={styles.closeButtonText}>×</Text></Pressable>
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" showsVerticalScrollIndicator={false}>
              <Text style={styles.inputLabel}>TÍTULO</Text>
              <TextInput
                value={form.title}
                onChangeText={(title) => setForm((current) => ({ ...current, title }))}
                placeholder="Ex.: Estudar JavaScript"
                placeholderTextColor="#A4ADBA"
                style={styles.textInput}
                maxLength={90}
                autoFocus
              />
              <Text style={styles.inputLabel}>DESCRIÇÃO <Text style={styles.optionalText}>· opcional</Text></Text>
              <TextInput
                value={form.description}
                onChangeText={(description) => setForm((current) => ({ ...current, description }))}
                placeholder="Adiciona algum detalhe..."
                placeholderTextColor="#A4ADBA"
                style={[styles.textInput, styles.descriptionInput]}
                multiline
                textAlignVertical="top"
                maxLength={300}
              />
              <Text style={styles.inputLabel}>PRIORIDADE</Text>
              <View style={styles.priorityOptions}>
                {PRIORITIES.map((item) => (
                  <Pressable key={item.value} onPress={() => setForm((current) => ({ ...current, priority: item.value }))} style={[styles.priorityOption, form.priority === item.value && styles.priorityOptionSelected, form.priority === item.value && { borderColor: item.color }] }>
                    <View style={[styles.priorityDot, { backgroundColor: item.color }]} />
                    <Text style={[styles.priorityOptionText, form.priority === item.value && { color: item.color }]}>{item.label}</Text>
                  </Pressable>
                ))}
              </View>
              <Pressable onPress={saveTask} disabled={saving} style={[styles.saveButton, saving && styles.saveButtonDisabled]}>
                {saving ? <ActivityIndicator color="#FFFFFF" /> : <Text style={styles.saveButtonText}>{editingTask ? 'Salvar alterações' : 'Criar tarefa'}</Text>}
              </Pressable>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1, backgroundColor: COLORS.background },
  container: { flex: 1, paddingHorizontal: 22, paddingTop: Platform.OS === 'android' ? 14 : 8 },
  header: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 22 },
  eyebrow: { color: COLORS.muted, fontSize: 10, fontWeight: '800', letterSpacing: 1.6 },
  heading: { color: COLORS.text, fontSize: 36, lineHeight: 42, fontWeight: '900', letterSpacing: -1.5 },
  headingDot: { color: COLORS.primary },
  avatar: { width: 44, height: 44, borderRadius: 15, backgroundColor: '#E7E8FF', alignItems: 'center', justifyContent: 'center' },
  avatarText: { color: COLORS.primary, fontSize: 20, fontWeight: '900' },
  summaryCard: { backgroundColor: '#202541', borderRadius: 23, padding: 20, marginBottom: 26 },
  summaryTop: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' },
  summaryLabel: { color: '#AEB5D0', fontSize: 10, letterSpacing: 1.2, fontWeight: '800', marginBottom: 7 },
  summaryTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  progressCircle: { width: 48, height: 48, borderRadius: 24, borderWidth: 3, borderColor: '#777AF0', alignItems: 'center', justifyContent: 'center' },
  progressValue: { color: '#FFFFFF', fontSize: 12, fontWeight: '900' },
  progressTrack: { height: 7, backgroundColor: '#414763', borderRadius: 10, marginTop: 20, marginBottom: 17, overflow: 'hidden' },
  progressFill: { height: 7, backgroundColor: '#8587FF', borderRadius: 10 },
  statsRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  statNumber: { color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginBottom: 2 },
  statLabel: { color: '#AEB5D0', fontSize: 11, fontWeight: '600' },
  statDivider: { width: 1, height: 29, backgroundColor: '#414763' },
  sectionHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  sectionTitle: { color: COLORS.text, fontWeight: '900', fontSize: 21, letterSpacing: -0.5 },
  sectionSubtitle: { color: COLORS.muted, marginTop: 4, fontSize: 12 },
  addButton: { width: 43, height: 43, borderRadius: 14, backgroundColor: COLORS.primary, alignItems: 'center', justifyContent: 'center', shadowColor: COLORS.primary, shadowOpacity: 0.25, shadowRadius: 9, shadowOffset: { width: 0, height: 5 }, elevation: 4 },
  addButtonText: { color: '#FFFFFF', fontSize: 28, lineHeight: 31, fontWeight: '400' },
  filters: { flexDirection: 'row', marginBottom: 13, gap: 8 },
  filterChip: { backgroundColor: '#E9ECF4', paddingVertical: 9, paddingHorizontal: 13, borderRadius: 20 },
  filterChipActive: { backgroundColor: '#E5E6FF' },
  filterText: { color: COLORS.muted, fontSize: 11, fontWeight: '700' },
  filterTextActive: { color: COLORS.primary, fontWeight: '900' },
  listContent: { paddingBottom: 24, gap: 10 },
  emptyListContent: { flexGrow: 1, justifyContent: 'center', paddingBottom: 45 },
  taskCard: { flexDirection: 'row', alignItems: 'flex-start', backgroundColor: COLORS.surface, borderWidth: 1, borderColor: COLORS.border, padding: 14, borderRadius: 18, gap: 12 },
  taskCardDone: { backgroundColor: '#FAFBFD' },
  checkButton: { marginTop: 2, width: 23, height: 23, borderRadius: 8, borderWidth: 1.7, borderColor: '#C7CDDA', alignItems: 'center', justifyContent: 'center' },
  checkButtonDone: { backgroundColor: COLORS.green, borderColor: COLORS.green },
  checkMark: { color: '#FFFFFF', fontSize: 14, fontWeight: '900', lineHeight: 17 },
  taskMain: { flex: 1 },
  taskTitle: { color: COLORS.text, fontSize: 14, fontWeight: '800', lineHeight: 19 },
  taskTitleDone: { color: '#8F99A8', textDecorationLine: 'line-through' },
  taskDescription: { color: COLORS.muted, fontSize: 11, lineHeight: 16, marginTop: 5 },
  taskMeta: { flexDirection: 'row', alignItems: 'center', gap: 9, marginTop: 9 },
  priorityBadge: { paddingHorizontal: 9, paddingVertical: 4, borderRadius: 7 },
  priorityText: { fontSize: 9, fontWeight: '900' },
  taskHint: { color: '#A2AAB7', fontSize: 9, fontWeight: '600' },
  deleteButton: { width: 27, height: 27, alignItems: 'center', justifyContent: 'center', marginTop: -5, marginRight: -5 },
  deleteIcon: { color: '#A4ADBA', fontSize: 24, lineHeight: 27, fontWeight: '300' },
  emptyState: { alignItems: 'center', paddingHorizontal: 28 },
  emptyEmoji: { width: 58, height: 58, lineHeight: 58, textAlign: 'center', borderRadius: 20, overflow: 'hidden', backgroundColor: '#E8E9FF', color: COLORS.primary, fontSize: 27, marginBottom: 16 },
  emptyTitle: { color: COLORS.text, fontWeight: '900', fontSize: 17, marginBottom: 7 },
  emptyText: { color: COLORS.muted, fontSize: 12, lineHeight: 18, textAlign: 'center' },
  emptyAction: { backgroundColor: COLORS.primary, paddingHorizontal: 17, paddingVertical: 12, borderRadius: 12, marginTop: 17 },
  emptyActionText: { color: '#FFFFFF', fontSize: 12, fontWeight: '800' },
  errorBox: { backgroundColor: '#FFF0F1', borderColor: '#F5D4D8', borderWidth: 1, padding: 16, borderRadius: 15 },
  errorTitle: { color: '#A93643', fontSize: 13, fontWeight: '900', marginBottom: 5 },
  errorText: { color: '#9B5960', fontSize: 11, lineHeight: 16 },
  retryButton: { alignSelf: 'flex-start', paddingVertical: 8, marginTop: 5 },
  retryText: { color: '#A93643', fontSize: 11, fontWeight: '900' },
  loadingBox: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  loadingText: { marginTop: 12, color: COLORS.muted, fontSize: 12 },
  modalBackdrop: { flex: 1, backgroundColor: 'rgba(20, 26, 45, 0.45)', justifyContent: 'flex-end' },
  modalDismissArea: { flex: 1 },
  modalCard: { backgroundColor: '#FFFFFF', borderTopLeftRadius: 27, borderTopRightRadius: 27, paddingHorizontal: 23, paddingTop: 12, paddingBottom: Platform.OS === 'ios' ? 34 : 24, maxHeight: '88%' },
  modalHandle: { alignSelf: 'center', width: 38, height: 4, borderRadius: 5, backgroundColor: '#DDE1E9', marginBottom: 20 },
  modalHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 23 },
  modalEyebrow: { color: COLORS.primary, fontSize: 9, letterSpacing: 1.2, fontWeight: '900', marginBottom: 5 },
  modalTitle: { color: COLORS.text, fontSize: 23, fontWeight: '900', letterSpacing: -0.5 },
  closeButton: { width: 33, height: 33, borderRadius: 11, backgroundColor: '#F1F3F8', alignItems: 'center', justifyContent: 'center' },
  closeButtonText: { color: COLORS.muted, fontSize: 23, lineHeight: 25 },
  inputLabel: { color: '#697587', fontSize: 10, fontWeight: '900', letterSpacing: 1, marginBottom: 8, marginTop: 4 },
  optionalText: { color: '#A4ADBA', fontWeight: '600', letterSpacing: 0 },
  textInput: { backgroundColor: '#F7F8FB', borderWidth: 1, borderColor: '#E8EBF1', borderRadius: 13, paddingHorizontal: 14, paddingVertical: 13, color: COLORS.text, fontSize: 13, marginBottom: 17 },
  descriptionInput: { minHeight: 82, paddingTop: 12 },
  priorityOptions: { flexDirection: 'row', gap: 8, marginBottom: 25 },
  priorityOption: { flex: 1, flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, borderWidth: 1, borderColor: COLORS.border, borderRadius: 11, paddingVertical: 11, backgroundColor: '#FFFFFF' },
  priorityOptionSelected: { backgroundColor: '#FAFBFF', borderWidth: 1.5 },
  priorityDot: { width: 7, height: 7, borderRadius: 4 },
  priorityOptionText: { color: COLORS.muted, fontSize: 11, fontWeight: '800' },
  saveButton: { backgroundColor: COLORS.primary, borderRadius: 14, paddingVertical: 15, alignItems: 'center', marginBottom: 4 },
  saveButtonDisabled: { opacity: 0.65 },
  saveButtonText: { color: '#FFFFFF', fontWeight: '900', fontSize: 13 },
});
