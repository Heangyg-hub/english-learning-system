import { useState, useEffect } from 'react';
import {
  Card,
  Select,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Switch,
  Space,
  Popconfirm,
  message,
  Breadcrumb,
  Tabs,
  List,
  Empty,
  Typography,
  Tag,
} from 'antd';
import { Icon } from '@iconify/react';
import { programService } from '../services/programService';
import { vocabularyService } from '../services/vocabularyService';

const { Title, Text } = Typography;

export default function CurriculumPage() {
  const [programs, setPrograms] = useState([]);
  const [selectedProgramId, setSelectedProgramId] = useState(null);

  const [levels, setLevels] = useState([]);
  const [selectedLevel, setSelectedLevel] = useState(null);

  const [subjects, setSubjects] = useState([]);
  const [selectedSubject, setSelectedSubject] = useState(null);

  const [sessions, setSessions] = useState([]);
  const [selectedSession, setSelectedSession] = useState(null);

  const [view, setView] = useState('levels'); // 'levels' | 'subjects' | 'sessions' | 'content'
  const [loading, setLoading] = useState(false);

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

  // Content
  const [allVocab, setAllVocab] = useState([]);
  const [mwForm] = Form.useForm();
  const [antonymForm] = Form.useForm();

  useEffect(() => {
    const init = async () => {
      try {
        const res = await programService.getAll();
        const list = res.data || [];
        setPrograms(list);
        if (list.length > 0) {
          setSelectedProgramId(list[0]._id);
        }
      } catch {
        message.error('Failed to load programs');
      }
    };
    init();
  }, []);

  useEffect(() => {
    if (!selectedProgramId) return;
    setView('levels');
    setSelectedLevel(null);
    setSelectedSubject(null);
    setSelectedSession(null);
    fetchLevels(selectedProgramId);
  }, [selectedProgramId]);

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
      const res = await programService.getSubjects(selectedProgramId, levelId);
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
      const res = await programService.getSessions(selectedProgramId, levelId, subjectId);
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
        programService.getSessionById(selectedProgramId, selectedLevel._id, selectedSubject._id, sessionId),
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
    if (lvl) levelForm.setFieldsValue(lvl);
    else {
      levelForm.resetFields();
      levelForm.setFieldsValue({ order: levels.length + 1, isActive: true });
    }
    setLevelModalOpen(true);
  };

  const handleLevelSubmit = async (values) => {
    setSaving(true);
    try {
      if (editingLevel) {
        await programService.updateLevel(selectedProgramId, editingLevel._id, values);
        message.success('Level updated');
      } else {
        await programService.createLevel(selectedProgramId, values);
        message.success('Level created');
      }
      setLevelModalOpen(false);
      fetchLevels(selectedProgramId);
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save level');
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteLevel = async (levelId) => {
    try {
      await programService.deleteLevel(selectedProgramId, levelId);
      message.success('Level deleted');
      fetchLevels(selectedProgramId);
    } catch {
      message.error('Failed to delete level');
    }
  };

  // Subject CRUD
  const openSubjectModal = (subj = null) => {
    setEditingSubject(subj);
    if (subj) subjectForm.setFieldsValue(subj);
    else {
      subjectForm.resetFields();
      subjectForm.setFieldsValue({ teacher: 'SENGHEANG', order: subjects.length + 1, isActive: true });
    }
    setSubjectModalOpen(true);
  };

  const handleSubjectSubmit = async (values) => {
    setSaving(true);
    try {
      if (editingSubject) {
        await programService.updateSubject(selectedProgramId, selectedLevel._id, editingSubject._id, values);
        message.success('Subject updated');
      } else {
        await programService.createSubject(selectedProgramId, selectedLevel._id, values);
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
      await programService.deleteSubject(selectedProgramId, selectedLevel._id, subjectId);
      message.success('Subject deleted');
      fetchSubjects(selectedLevel._id);
    } catch {
      message.error('Failed to delete subject');
    }
  };

  // Session CRUD
  const openSessionModal = (sess = null) => {
    setEditingSession(sess);
    if (sess) sessionForm.setFieldsValue(sess);
    else {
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
          selectedProgramId,
          selectedLevel._id,
          selectedSubject._id,
          editingSession._id,
          values
        );
        message.success('Class date updated');
      } else {
        await programService.createSession(selectedProgramId, selectedLevel._id, selectedSubject._id, values);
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
      await programService.deleteSession(selectedProgramId, selectedLevel._id, selectedSubject._id, sessionId);
      message.success('Class date deleted');
      fetchSessions(selectedLevel._id, selectedSubject._id);
    } catch {
      message.error('Failed to delete class date');
    }
  };

  // Session Content
  const saveSessionContent = async (patch) => {
    try {
      const res = await programService.updateSession(
        selectedProgramId,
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

  const selectedVocabIds = (selectedSession?.vocabularyIds || []).map((v) =>
    typeof v === 'string' ? v : v._id
  );

  return (
    <Card
      style={{ borderRadius: 14 }}
      title={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={4} style={{ margin: 0, fontWeight: 700 }}>Subjects &amp; Class Dates</Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Manage Levels, Subjects (Day 1...), Class Dates, and Lesson Vocabulary / Grammar / Antonyms
            </Text>
          </div>
          <Space>
            <Select
              style={{ width: 240 }}
              value={selectedProgramId}
              onChange={setSelectedProgramId}
              placeholder="Select Program"
              options={programs.map((p) => ({ value: p._id, label: p.name }))}
            />
            {view === 'levels' && (
              <Button type="primary" icon={<Icon icon="lucide:plus" />} onClick={() => openLevelModal()}>
                Add Level / Branch
              </Button>
            )}
            {view === 'subjects' && (
              <Button type="primary" icon={<Icon icon="lucide:plus" />} onClick={() => openSubjectModal()}>
                Add Subject
              </Button>
            )}
            {view === 'sessions' && (
              <Button type="primary" icon={<Icon icon="lucide:plus" />} onClick={() => openSessionModal()}>
                Add Class Date
              </Button>
            )}
          </Space>
        </div>
      }
    >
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
        <Table
          dataSource={levels}
          rowKey="_id"
          loading={loading}
          pagination={false}
          columns={[
            {
              title: 'Order',
              width: 80,
              render: (_, __, idx) =>
                renderReorderBtns(levels, idx, setLevels, (ids) => programService.reorderLevels(selectedProgramId, ids)),
            },
            {
              title: 'Course / Branch',
              render: (_, r) => (
                <div>
                  <Text strong>{r.name}</Text>
                  <div><Tag color="blue" style={{ marginTop: 4 }}>{r.code}</Tag></div>
                </div>
              ),
            },
            {
              title: 'Actions',
              align: 'right',
              render: (_, r) => (
                <Space>
                  <Button
                    type="primary"
                    size="small"
                    ghost
                    onClick={() => {
                      setSelectedLevel(r);
                      setView('subjects');
                      fetchSubjects(r._id);
                    }}
                  >
                    Subjects →
                  </Button>
                  <Button type="text" icon={<Icon icon="lucide:edit" />} onClick={() => openLevelModal(r)} />
                  <Popconfirm title="Delete level?" onConfirm={() => handleDeleteLevel(r._id)}>
                    <Button type="text" danger icon={<Icon icon="lucide:trash-2" />} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      )}

      {view === 'subjects' && (
        <Table
          dataSource={subjects}
          rowKey="_id"
          loading={loading}
          pagination={false}
          columns={[
            {
              title: 'Order',
              width: 80,
              render: (_, __, idx) =>
                renderReorderBtns(subjects, idx, setSubjects, (ids) =>
                  programService.reorderSubjects(selectedProgramId, selectedLevel._id, ids)
                ),
            },
            {
              title: 'Subject',
              render: (_, r) => (
                <div>
                  <Text strong>{r.title}</Text>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    Teacher: {r.teacher || 'SENGHEANG'} · {r.sessionCount || 0} class dates · {r.wordCount || 0} words
                  </div>
                </div>
              ),
            },
            {
              title: 'Actions',
              align: 'right',
              render: (_, r) => (
                <Space>
                  <Button
                    type="primary"
                    size="small"
                    ghost
                    onClick={() => {
                      setSelectedSubject(r);
                      setView('sessions');
                      fetchSessions(selectedLevel._id, r._id);
                    }}
                  >
                    Class Dates →
                  </Button>
                  <Button type="text" icon={<Icon icon="lucide:edit" />} onClick={() => openSubjectModal(r)} />
                  <Popconfirm title="Delete subject?" onConfirm={() => handleDeleteSubject(r._id)}>
                    <Button type="text" danger icon={<Icon icon="lucide:trash-2" />} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      )}

      {view === 'sessions' && (
        <Table
          dataSource={sessions}
          rowKey="_id"
          loading={loading}
          pagination={false}
          columns={[
            {
              title: 'Order',
              width: 80,
              render: (_, __, idx) =>
                renderReorderBtns(sessions, idx, setSessions, (ids) =>
                  programService.reorderSessions(selectedProgramId, selectedLevel._id, selectedSubject._id, ids)
                ),
            },
            {
              title: 'Class Date / Session',
              render: (_, r) => (
                <div>
                  <Text strong>{r.dateLabel}</Text>
                  <div style={{ fontSize: 12, color: '#64748b' }}>
                    Teacher: {r.teacher || 'SENGHEANG'} · {r.wordCount || 0} words · {r.measureWordCount || 0} grammar · {r.antonymCount || 0} antonyms
                  </div>
                </div>
              ),
            },
            {
              title: 'Actions',
              align: 'right',
              render: (_, r) => (
                <Space>
                  <Button
                    type="primary"
                    size="small"
                    ghost
                    onClick={() => {
                      setView('content');
                      fetchSessionDetail(r._id);
                    }}
                  >
                    Content →
                  </Button>
                  <Button type="text" icon={<Icon icon="lucide:edit" />} onClick={() => openSessionModal(r)} />
                  <Popconfirm title="Delete class date?" onConfirm={() => handleDeleteSession(r._id)}>
                    <Button type="text" danger icon={<Icon icon="lucide:trash-2" />} />
                  </Popconfirm>
                </Space>
              ),
            },
          ]}
        />
      )}

      {view === 'content' && selectedSession && (
        <Tabs
          items={[
            {
              key: 'vocab',
              label: `Vocabulary (${selectedVocabIds.length})`,
              children: (
                <div>
                  <Select
                    mode="multiple"
                    showSearch
                    style={{ width: '100%', marginBottom: 16 }}
                    placeholder="Search & select words from Dictionary..."
                    value={selectedVocabIds}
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
                                saveSessionContent({ vocabularyIds: selectedVocabIds.filter((id) => id !== w._id) })
                              }
                            >
                              Remove
                            </Button>,
                          ]}
                        >
                          <div>
                            <Text strong>{w.word}</Text> <Text type="secondary">{w.pronunciation}</Text>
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
                  <Form
                    form={mwForm}
                    layout="inline"
                    onFinish={async (vals) => {
                      await saveSessionContent({ measureWords: [...(selectedSession.measureWords || []), vals] });
                      mwForm.resetFields();
                    }}
                    style={{ marginBottom: 16, gap: 8 }}
                  >
                    <Form.Item name="title" rules={[{ required: true }]}><Input placeholder="Pattern / Measure Word" /></Form.Item>
                    <Form.Item name="meaning"><Input placeholder="Meaning" /></Form.Item>
                    <Form.Item name="example"><Input placeholder="Example" /></Form.Item>
                    <Button type="primary" htmlType="submit">Add</Button>
                  </Form>
                  <List
                    bordered
                    size="small"
                    dataSource={selectedSession.measureWords || []}
                    renderItem={(item, idx) => (
                      <List.Item
                        actions={[
                          <Button
                            key="del"
                            type="text"
                            danger
                            size="small"
                            onClick={() =>
                              saveSessionContent({
                                measureWords: selectedSession.measureWords.filter((_, i) => i !== idx),
                              })
                            }
                          >
                            Delete
                          </Button>,
                        ]}
                      >
                        <div>
                          <Text strong>{item.title}</Text>
                          {item.meaning && <div style={{ fontSize: 12, color: '#475569' }}>{item.meaning}</div>}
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
                  <Form
                    form={antonymForm}
                    layout="inline"
                    onFinish={async (vals) => {
                      await saveSessionContent({ antonyms: [...(selectedSession.antonyms || []), vals] });
                      antonymForm.resetFields();
                    }}
                    style={{ marginBottom: 16, gap: 8 }}
                  >
                    <Form.Item name="word" rules={[{ required: true }]}><Input placeholder="Word" /></Form.Item>
                    <Form.Item name="antonym" rules={[{ required: true }]}><Input placeholder="Antonym" /></Form.Item>
                    <Form.Item name="meaning"><Input placeholder="Meaning" /></Form.Item>
                    <Button type="primary" htmlType="submit">Add</Button>
                  </Form>
                  <List
                    bordered
                    size="small"
                    dataSource={selectedSession.antonyms || []}
                    renderItem={(item, idx) => (
                      <List.Item
                        actions={[
                          <Button
                            key="del"
                            type="text"
                            danger
                            size="small"
                            onClick={() =>
                              saveSessionContent({
                                antonyms: selectedSession.antonyms.filter((_, i) => i !== idx),
                              })
                            }
                          >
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
      <Modal title={editingLevel ? 'Edit Level / Branch' : 'Add Level / Branch'} open={levelModalOpen} onCancel={() => setLevelModalOpen(false)} footer={null} destroyOnClose>
        <Form form={levelForm} layout="vertical" onFinish={handleLevelSubmit} style={{ marginTop: 12 }}>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="code" label="Course Label / Code" rules={[{ required: true }]} style={{ width: 160 }}>
              <Input placeholder="e.g. Self Study" />
            </Form.Item>
            <Form.Item name="name" label="Branch / Level Name" rules={[{ required: true }]} style={{ flex: 1 }}>
              <Input placeholder="e.g. Branch Home" />
            </Form.Item>
          </div>
          <Form.Item name="description" label="Description"><Input.TextArea rows={2} /></Form.Item>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="order" label="Sort Order" style={{ flex: 1 }}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="isActive" label="Active" valuePropName="checked" style={{ flex: 1 }}><Switch /></Form.Item>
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
      <Modal title={editingSubject ? 'Edit Subject' : 'Add Subject'} open={subjectModalOpen} onCancel={() => setSubjectModalOpen(false)} footer={null} destroyOnClose>
        <Form form={subjectForm} layout="vertical" onFinish={handleSubjectSubmit} style={{ marginTop: 12 }}>
          <Form.Item name="title" label="Subject Title" rules={[{ required: true }]}><Input placeholder="e.g. Day 1" /></Form.Item>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="teacher" label="Teacher" style={{ flex: 1 }}><Input placeholder="SENGHEANG" /></Form.Item>
            <Form.Item name="lastStudied" label="Last Studied (optional)" style={{ flex: 1 }}><Input placeholder="e.g. Oct 21" /></Form.Item>
          </div>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="order" label="Sort Order" style={{ flex: 1 }}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
            <Form.Item name="isActive" label="Active" valuePropName="checked" style={{ flex: 1 }}><Switch /></Form.Item>
          </div>
          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setSubjectModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={saving}>Save</Button>
            </Space>
          </div>
        </Form>
      </Modal>

      {/* Session Modal */}
      <Modal title={editingSession ? 'Edit Class Date' : 'Add Class Date'} open={sessionModalOpen} onCancel={() => setSessionModalOpen(false)} footer={null} destroyOnClose>
        <Form form={sessionForm} layout="vertical" onFinish={handleSessionSubmit} style={{ marginTop: 12 }}>
          <Form.Item name="dateLabel" label="Class Date & Time" rules={[{ required: true }]}>
            <Input placeholder="e.g. Sat, Jul 4, 2026 · 7:00 PM – 8:30 PM" />
          </Form.Item>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="teacher" label="Teacher" style={{ flex: 1 }}><Input placeholder="SENGHEANG" /></Form.Item>
            <Form.Item name="order" label="Sort Order" style={{ flex: 1 }}><InputNumber min={0} style={{ width: '100%' }} /></Form.Item>
          </div>
          <Form.Item name="isActive" label="Active" valuePropName="checked"><Switch /></Form.Item>
          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setSessionModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={saving}>Save</Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </Card>
  );
}
