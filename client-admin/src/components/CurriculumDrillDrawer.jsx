import { useState, useEffect } from 'react';
import {
  Drawer,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Switch,
  Tag,
  Space,
  Popconfirm,
  message,
  Breadcrumb,
  Tabs,
  Select,
  List,
  Empty,
  Typography,
} from 'antd';
import { Icon } from '@iconify/react';
import { programService } from '../services/programService';
import { vocabularyService } from '../services/vocabularyService';

const { Text } = Typography;

export default function CurriculumDrillDrawer({ program, open, onClose, onChanged }) {
  const [view, setView] = useState('levels'); // 'levels' | 'subjects' | 'sessions' | 'content'
  const [loading, setLoading] = useState(false);

  // Drill state
  const [levels, setLevels] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState(null);

  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);

  // Modals
  const [levelModalOpen, setLevelModalOpen] = useState(false);
  const [editingLevel, setEditingLevel] = useState(null);
  const [levelForm] = Form.useForm();

  const [subjectModalOpen, setSubjectModalOpen] = useState(false);
  const [editingSubject, setEditingSubject] = useState(null);
  const [subjectForm] = Form.useForm();

  const [sessionModalOpen, setSessionModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [sessionForm] = Form.useForm();

  const [saving, setSaving] = useState(false);

  // Session Content state
  const [allVocab, setAllVocab] = useState([]);
  const [vocabSearch, setVocabSearch] = useState('');
  const [mwForm] = Form.useForm();
  const [antonymForm] = Form.useForm();

  useEffect(() => {
    if (open && program?._id) {
      setView('levels');
      setSelectedLevel(null);
      setSelectedSubject(null);
      setSelectedSession(null);
      fetchLevels(program._id);
    }
  }, [open, program?._id]);

  const fetchLevels = async (programId) => {
    setLoading(true);
    try {
      const res = await programService.getLevels(programId);
      setLevels(res.data || []);
    } catch {
      message.error('Failed to load levels');
    } finally {
      setLoading(false);
    }
  };

  const fetchSubjects = async (levelId) => {
    setLoading(true);
    try {
      const res = await programService.getSubjects(program._id, levelId);
      setSubjects(res.data || []);
    } catch {
      message.error('Failed to load subjects');
    } finally {
      setLoading(false);
    }
  };

  const fetchSessions = async (levelId, subjectId) => {
    setLoading(true);
    try {
      const res = await programService.getSessions(program._id, levelId, subjectId);
      setSessions(res.data || []);
    } catch {
      message.error('Failed to load class dates');
    } finally {
      setLoading(false);
    }
  };

  const fetchSessionDetail = async (sessionId) => {
    setLoading(true);
    try {
      const [sessRes, vocabRes] = await Promise.all([
        programService.getSessionById(program._id, selectedLevel._id, selectedSubject._id, sessionId),
        vocabularyService.getAll({ limit: 200 }),
      ]);
      setSelectedSession(sessRes.data);
      setAllVocab(vocabRes.data || []);
    } catch {
      message.error('Failed to load session content');
    } finally {
      setLoading(false);
    }
  };

  // Shared move helper
  const moveItem = async (items, index, direction, setItems, reorderApi) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const next = [...items];
    [next[index], next[targetIdx]] = [next[targetIdx], next[index]];
    setItems(next);
    try {
      await reorderApi(next.map((item) => item._id));
      message.success('Order updated');
    } catch {
      message.error('Failed to save order');
    }
  };

  // Level CRUD
  const openLevelModal = (lvl = null) => {
    setEditingLevel(lvl);
    if (lvl) {
      levelForm.setFieldsValue(lvl);
    } else {
      levelForm.resetFields();
      levelForm.setFieldsValue({ order: levels.length + 1, isActive: true });
    }
    setLevelModalOpen(true);
  };

  const handleLevelSubmit = async (values) => {
    setSaving(true);
    try {
      if (editingLevel) {
        await programService.updateLevel(program._id, editingLevel._id, values);
        message.success('Level updated');
      } else {
        await programService.createLevel(program._id, values);
        message.success('Level created');
      }
      setLevelModalOpen(false);
      fetchLevels(program._id);
      onChanged?.();
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save level');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLevel = async (levelId) => {
    try {
      await programService.deleteLevel(program._id, levelId);
      message.success('Level deleted');
      fetchLevels(program._id);
      onChanged?.();
    } catch {
      message.error('Failed to delete level');
    }
  };

  // Subject CRUD
  const openSubjectModal = (subj = null) => {
    setEditingSubject(subj);
    if (subj) {
      subjectForm.setFieldsValue(subj);
    } else {
      subjectForm.resetFields();
      subjectForm.setFieldsValue({ teacher: 'SENGHEANG', order: subjects.length + 1, isActive: true });
    }
    setSubjectModalOpen(true);
  };

  const handleSubjectSubmit = async (values) => {
    setSaving(true);
    try {
      if (editingSubject) {
        await programService.updateSubject(program._id, selectedLevel._id, editingSubject._id, values);
        message.success('Subject updated');
      } else {
        await programService.createSubject(program._id, selectedLevel._id, values);
        message.success('Subject created');
      }
      setSubjectModalOpen(false);
      fetchSubjects(selectedLevel._id);
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save subject');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSubject = async (subjectId) => {
    try {
      await programService.deleteSubject(program._id, selectedLevel._id, subjectId);
      message.success('Subject deleted');
      fetchSubjects(selectedLevel._id);
    } catch {
      message.error('Failed to delete subject');
    }
  };

  // Class Session CRUD
  const openSessionModal = (sess = null) => {
    setEditingSession(sess);
    if (sess) {
      sessionForm.setFieldsValue(sess);
    } else {
      sessionForm.resetFields();
      sessionForm.setFieldsValue({
        teacher: selectedSubject?.teacher || 'SENGHEANG',
        order: sessions.length + 1,
        isActive: true,
      });
    }
    setSessionModalOpen(true);
  };

  const handleSessionSubmit = async (values) => {
    setSaving(true);
    try {
      if (editingSession) {
        await programService.updateSession(
          program._id,
          selectedLevel._id,
          selectedSubject._id,
          editingSession._id,
          values
        );
        message.success('Class date updated');
      } else {
        await programService.createSession(
          program._id,
          selectedLevel._id,
          selectedSubject._id,
          values
        );
        message.success('Class date created');
      }
      setSessionModalOpen(false);
      fetchSessions(selectedLevel._id, selectedSubject._id);
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save class date');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteSession = async (sessionId) => {
    try {
      await programService.deleteSession(program._id, selectedLevel._id, selectedSubject._id, sessionId);
      message.success('Class date deleted');
      fetchSessions(selectedLevel._id, selectedSubject._id);
    } catch {
      message.error('Failed to delete class date');
    }
  };

  // Session Content updates
  const saveSessionContent = async (patch) => {
    try {
      const res = await programService.updateSession(
        program._id,
        selectedLevel._id,
        selectedSubject._id,
        selectedSession._id,
        patch
      );
      setSelectedSession(res.data);
      fetchSessions(selectedLevel._id, selectedSubject._id);
      message.success('Content updated');
    } catch {
      message.error('Failed to update content');
    }
  };

  const handleAddMeasureWord = async (values) => {
    const next = [...(selectedSession?.measureWords || []), values];
    await saveSessionContent({ measureWords: next });
    mwForm.resetFields();
  };

  const handleRemoveMeasureWord = async (idx) => {
    const next = (selectedSession?.measureWords || []).filter((_, i) => i !== idx);
    await saveSessionContent({ measureWords: next });
  };

  const handleAddAntonym = async (values) => {
    const next = [...(selectedSession?.antonyms || []), values];
    await saveSessionContent({ antonyms: next });
    antonymForm.resetFields();
  };

  const handleRemoveAntonym = async (idx) => {
    const next = (selectedSession?.antonyms || []).filter((_, i) => i !== idx);
    await saveSessionContent({ antonyms: next });
  };

  const renderReorderBtns = (items, idx, setItems, reorderFn) => (
    <Space size={2}>
      <Button
        type="text"
        size="small"
        disabled={idx === 0}
        icon={<Icon icon="lucide:arrow-up" width={14} />}
        onClick={() => moveItem(items, idx, -1, setItems, reorderFn)}
      />
      <Button
        type="text"
        size="small"
        disabled={idx === items.length - 1}
        icon={<Icon icon="lucide:arrow-down" width={14} />}
        onClick={() => moveItem(items, idx, 1, setItems, reorderFn)}
      />
    </Space>
  );

  const levelColumns = [
    {
      title: 'Order',
      width: 80,
      render: (_, __, idx) =>
        renderReorderBtns(levels, idx, setLevels, (ids) => programService.reorderLevels(program._id, ids)),
    },
    {
      title: 'Course / Level',
      render: (_, record) => (
        <div>
          <Text strong>{record.name}</Text>
          <div>
            <Tag color="blue" style={{ marginTop: 4 }}>{record.code}</Tag>
            {!record.isActive && <Tag>Draft</Tag>}
          </div>
        </div>
      ),
    },
    {
      title: 'Actions',
      align: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            ghost
            onClick={() => {
              setSelectedLevel(record);
              setView('subjects');
              fetchSubjects(record._id);
            }}
          >
            Subjects →
          </Button>
          <Button type="text" icon={<Icon icon="lucide:edit" />} onClick={() => openLevelModal(record)} />
          <Popconfirm title="Delete this level and all its subjects?" onConfirm={() => handleDeleteLevel(record._id)}>
            <Button type="text" danger icon={<Icon icon="lucide:trash-2" />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const subjectColumns = [
    {
      title: 'Order',
      width: 80,
      render: (_, __, idx) =>
        renderReorderBtns(subjects, idx, setSubjects, (ids) =>
          programService.reorderSubjects(program._id, selectedLevel._id, ids)
        ),
    },
    {
      title: 'Subject',
      render: (_, record) => (
        <div>
          <Text strong>{record.title}</Text>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            Teacher: {record.teacher || 'SENGHEANG'} · {record.sessionCount || 0} class dates · {record.wordCount || 0} words
          </div>
        </div>
      ),
    },
    {
      title: 'Actions',
      align: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            ghost
            onClick={() => {
              setSelectedSubject(record);
              setView('sessions');
              fetchSessions(selectedLevel._id, record._id);
            }}
          >
            Class Dates →
          </Button>
          <Button type="text" icon={<Icon icon="lucide:edit" />} onClick={() => openSubjectModal(record)} />
          <Popconfirm title="Delete this subject and its class dates?" onConfirm={() => handleDeleteSubject(record._id)}>
            <Button type="text" danger icon={<Icon icon="lucide:trash-2" />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const sessionColumns = [
    {
      title: 'Order',
      width: 80,
      render: (_, __, idx) =>
        renderReorderBtns(sessions, idx, setSessions, (ids) =>
          programService.reorderSessions(program._id, selectedLevel._id, selectedSubject._id, ids)
        ),
    },
    {
      title: 'Class Date / Session',
      render: (_, record) => (
        <div>
          <Text strong>{record.dateLabel}</Text>
          <div style={{ fontSize: 12, color: '#64748b' }}>
            Teacher: {record.teacher || 'SENGHEANG'} · {record.wordCount || 0} words · {record.measureWordCount || 0} grammar · {record.antonymCount || 0} antonyms
          </div>
        </div>
      ),
    },
    {
      title: 'Actions',
      align: 'right',
      render: (_, record) => (
        <Space>
          <Button
            type="primary"
            size="small"
            ghost
            onClick={() => {
              setView('content');
              fetchSessionDetail(record._id);
            }}
          >
            Content →
          </Button>
          <Button type="text" icon={<Icon icon="lucide:edit" />} onClick={() => openSessionModal(record)} />
          <Popconfirm title="Delete this class date?" onConfirm={() => handleDeleteSession(record._id)}>
            <Button type="text" danger icon={<Icon icon="lucide:trash-2" />} />
          </Popconfirm>
        </Space>
      ),
    },
  ];

  const headerAddButton = () => {
    if (view === 'levels') {
      return (
        <Button type="primary" size="small" icon={<Icon icon="lucide:plus" />} onClick={() => openLevelModal()}>
          Add Level / Branch
        </Button>
      );
    }
    if (view === 'subjects') {
      return (
        <Button type="primary" size="small" icon={<Icon icon="lucide:plus" />} onClick={() => openSubjectModal()}>
          Add Subject
        </Button>
      );
    }
    if (view === 'sessions') {
      return (
        <Button type="primary" size="small" icon={<Icon icon="lucide:plus" />} onClick={() => openSessionModal()}>
          Add Class Date
        </Button>
      );
    }
    return null;
  };

  const selectedVocabIds = (selectedSession?.vocabularyIds || []).map((v) =>
    typeof v === 'string' ? v : v._id
  );

  return (
    <Drawer
      title={
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <Icon icon="lucide:layers" color="#2563eb" width={20} />
          <span>{program?.name || 'Curriculum'}</span>
        </div>
      }
      width={780}
      open={open}
      onClose={onClose}
      extra={headerAddButton()}
    >
      {/* Breadcrumb Navigation */}
      <Breadcrumb style={{ marginBottom: 16 }}>
        <Breadcrumb.Item>
          <a onClick={() => setView('levels')}>Levels</a>
        </Breadcrumb.Item>
        {selectedLevel && (
          <Breadcrumb.Item>
            <a onClick={() => setView('subjects')}>{selectedLevel.name}</a>
          </Breadcrumb.Item>
        )}
        {selectedSubject && (view === 'sessions' || view === 'content') && (
          <Breadcrumb.Item>
            <a onClick={() => setView('sessions')}>{selectedSubject.title}</a>
          </Breadcrumb.Item>
        )}
        {selectedSession && view === 'content' && (
          <Breadcrumb.Item>{selectedSession.dateLabel}</Breadcrumb.Item>
        )}
      </Breadcrumb>

      {view === 'levels' && (
        <Table dataSource={levels} columns={levelColumns} rowKey="_id" loading={loading} pagination={false} size="middle" />
      )}

      {view === 'subjects' && (
        <Table dataSource={subjects} columns={subjectColumns} rowKey="_id" loading={loading} pagination={false} size="middle" />
      )}

      {view === 'sessions' && (
        <Table dataSource={sessions} columns={sessionColumns} rowKey="_id" loading={loading} pagination={false} size="middle" />
      )}

      {view === 'content' && selectedSession && (
        <Tabs
          items={[
            {
              key: 'vocab',
              label: `Vocabulary (${selectedVocabIds.length})`,
              children: (
                <div>
                  <Text type="secondary" style={{ display: 'block', marginBottom: 10 }}>
                    Select dictionary words to include in this class date:
                  </Text>
                  <Select
                    mode="multiple"
                    showSearch
                    style={{ width: '100%', marginBottom: 16 }}
                    placeholder="Search & select words from Dictionary..."
                    value={selectedVocabIds}
                    onSearch={setVocabSearch}
                    filterOption={(input, option) =>
                      (option?.label ?? '').toLowerCase().includes(input.toLowerCase())
                    }
                    onChange={(ids) => saveSessionContent({ vocabularyIds: ids })}
                    options={allVocab.map((w) => ({
                      value: w._id,
                      label: `${w.word}${w.meanings?.[0]?.khmerMeaning ? ` — ${w.meanings[0].khmerMeaning}` : ''}`,
                    }))}
                  />
                  {selectedVocabIds.length === 0 ? (
                    <Empty description="No vocabulary linked to this class date yet" />
                  ) : (
                    <List
                      bordered
                      size="small"
                      dataSource={selectedSession.vocabularyIds || []}
                      renderItem={(w) => (
                        <List.Item
                          actions={[
                            <Button
                              key="rm"
                              type="text"
                              danger
                              size="small"
                              onClick={() =>
                                saveSessionContent({
                                  vocabularyIds: selectedVocabIds.filter((id) => id !== w._id),
                                })
                              }
                            >
                              Remove
                            </Button>,
                          ]}
                        >
                          <div>
                            <Text strong>{w.word}</Text>{' '}
                            <Text type="secondary">{w.pronunciation}</Text>
                            {w.meanings?.[0]?.khmerMeaning && (
                              <div style={{ fontSize: 12, color: '#059669' }}>{w.meanings[0].khmerMeaning}</div>
                            )}
                          </div>
                        </List.Item>
                      )}
                    />
                  )}
                </div>
              ),
            },
            {
              key: 'measureWords',
              label: `Measure Words / Grammar (${selectedSession.measureWords?.length || 0})`,
              children: (
                <div>
                  <Form form={mwForm} layout="inline" onFinish={handleAddMeasureWord} style={{ marginBottom: 16, gap: 8 }}>
                    <Form.Item name="title" rules={[{ required: true, message: 'Required' }]}>
                      <Input placeholder="Pattern / Measure Word" />
                    </Form.Item>
                    <Form.Item name="meaning">
                      <Input placeholder="Meaning / Explanation" />
                    </Form.Item>
                    <Form.Item name="example">
                      <Input placeholder="Example sentence" />
                    </Form.Item>
                    <Button type="primary" htmlType="submit">Add</Button>
                  </Form>
                  <List
                    bordered
                    size="small"
                    dataSource={selectedSession.measureWords || []}
                    locale={{ emptyText: 'No measure words / grammar added yet' }}
                    renderItem={(item, idx) => (
                      <List.Item
                        actions={[
                          <Button key="del" type="text" danger size="small" onClick={() => handleRemoveMeasureWord(idx)}>
                            Delete
                          </Button>,
                        ]}
                      >
                        <div>
                          <Text strong>{item.title}</Text>
                          {item.meaning && <div style={{ fontSize: 12, color: '#475569' }}>{item.meaning}</div>}
                          {item.example && <div style={{ fontSize: 12, color: '#64748b' }}>Ex: {item.example}</div>}
                        </div>
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
            {
              key: 'antonyms',
              label: `Antonyms (${selectedSession.antonyms?.length || 0})`,
              children: (
                <div>
                  <Form form={antonymForm} layout="inline" onFinish={handleAddAntonym} style={{ marginBottom: 16, gap: 8 }}>
                    <Form.Item name="word" rules={[{ required: true, message: 'Required' }]}>
                      <Input placeholder="Word" />
                    </Form.Item>
                    <Form.Item name="antonym" rules={[{ required: true, message: 'Required' }]}>
                      <Input placeholder="Antonym" />
                    </Form.Item>
                    <Form.Item name="meaning">
                      <Input placeholder="Khmer / Meaning" />
                    </Form.Item>
                    <Button type="primary" htmlType="submit">Add</Button>
                  </Form>
                  <List
                    bordered
                    size="small"
                    dataSource={selectedSession.antonyms || []}
                    locale={{ emptyText: 'No antonyms added yet' }}
                    renderItem={(item, idx) => (
                      <List.Item
                        actions={[
                          <Button key="del" type="text" danger size="small" onClick={() => handleRemoveAntonym(idx)}>
                            Delete
                          </Button>,
                        ]}
                      >
                        <div>
                          <Text strong>{item.word}</Text> ↔ <Text strong style={{ color: '#e11d48' }}>{item.antonym}</Text>
                          {item.meaning && <div style={{ fontSize: 12, color: '#64748b' }}>{item.meaning}</div>}
                        </div>
                      </List.Item>
                    )}
                  />
                </div>
              ),
            },
          ]}
        />
      )}

      {/* Level Modal */}
      <Modal
        title={editingLevel ? 'Edit Level / Branch' : 'Add Level / Branch'}
        open={levelModalOpen}
        onCancel={() => setLevelModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={levelForm} layout="vertical" onFinish={handleLevelSubmit} style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="code" label="Course Label / Code" rules={[{ required: true }]} style={{ width: 160 }}>
              <Input placeholder="e.g. Self Study" />
            </Form.Item>
            <Form.Item name="name" label="Branch / Level Name" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Input placeholder="e.g. Branch Home" />
            </Form.Item>
          </div>
          <Form.Item name="description" label="Description">
            <Input.TextArea rows={2} />
          </Form.Item>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="order" label="Sort Order" style={{ flex: 1 }}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="isActive" label="Active" valuePropName="checked" style={{ flex: 1 }}>
              <Switch />
            </Form.Item>
          </div>
          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setLevelModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={saving}>Save</Button>
            </Space>
          </div>
        </Form>
      </Modal>

      {/* Subject Modal */}
      <Modal
        title={editingSubject ? 'Edit Subject' : 'Add Subject'}
        open={subjectModalOpen}
        onCancel={() => setSubjectModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={subjectForm} layout="vertical" onFinish={handleSubjectSubmit} style={{ marginTop: 12 }}>
          <Form.Item name="title" label="Subject Title" rules={[{ required: true }]}>
            <Input placeholder="e.g. Day 1" />
          </Form.Item>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="teacher" label="Teacher" style={{ flex: 1 }}>
              <Input placeholder="SENGHEANG" />
            </Form.Item>
            <Form.Item name="lastStudied" label="Last Studied Label (optional)" style={{ flex: 1 }}>
              <Input placeholder="e.g. Oct 21" />
            </Form.Item>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="order" label="Sort Order" style={{ flex: 1 }}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
            <Form.Item name="isActive" label="Active" valuePropName="checked" style={{ flex: 1 }}>
              <Switch />
            </Form.Item>
          </div>
          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setSubjectModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={saving}>Save</Button>
            </Space>
          </div>
        </Form>
      </Modal>

      {/* Class Session Modal */}
      <Modal
        title={editingSession ? 'Edit Class Date' : 'Add Class Date'}
        open={sessionModalOpen}
        onCancel={() => setSessionModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={sessionForm} layout="vertical" onFinish={handleSessionSubmit} style={{ marginTop: 12 }}>
          <Form.Item name="dateLabel" label="Class Date & Time" rules={[{ required: true }]}>
            <Input placeholder="e.g. Sat, Jul 4, 2026 · 7:00 PM – 8:30 PM" />
          </Form.Item>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="teacher" label="Teacher" style={{ flex: 1 }}>
              <Input placeholder="SENGHEANG" />
            </Form.Item>
            <Form.Item name="order" label="Sort Order" style={{ flex: 1 }}>
              <InputNumber min={0} style={{ width: '100%' }} />
            </Form.Item>
          </div>
          <Form.Item name="isActive" label="Active" valuePropName="checked">
            <Switch />
          </Form.Item>
          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setSessionModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={saving}>Save</Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </Drawer>
  );
}
