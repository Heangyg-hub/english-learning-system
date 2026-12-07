import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Select,
  Tag,
  Space,
  Modal,
  Form,
  Input,
  Switch,
  Popconfirm,
  message,
  Typography,
  Dropdown,
} from 'antd';
import { Icon } from '@iconify/react';
import { programService } from '../services/programService';

const { Title, Text } = Typography;

export default function ClassSchedulePage() {
  const [sessions, setSessions] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [filterSubjectId, setFilterSubjectId] = useState('all');
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editingSession, setEditingSession] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchSubjects = async () => {
    try {
      const res = await programService.getAllSubjects();
      setSubjects(res.data || []);
    } catch {
      message.error('Failed to load subjects');
    }
  };

  const fetchSessions = async (subjectFilter = filterSubjectId) => {
    setLoading(true);
    try {
      const params = subjectFilter && subjectFilter !== 'all' ? { subjectId: subjectFilter } : {};
      const res = await programService.getAllSessions(params);
      setSessions(res.data || []);
    } catch {
      message.error('Failed to load class schedule');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubjects();
    fetchSessions('all');
  }, []);

  const handleSubjectFilterChange = (val) => {
    setFilterSubjectId(val);
    fetchSessions(val);
  };

  const openModal = (record = null) => {
    setEditingSession(record);
    if (record) {
      form.setFieldsValue({
        subjectId: record.subjectId?._id || record.subjectId,
        dateLabel: record.dateLabel,
        title: record.title || '',
        teacher: record.teacher || 'SENGHEANG',
        status: record.status || 'scheduled',
        isActive: record.isActive !== false,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        subjectId: filterSubjectId !== 'all' ? filterSubjectId : subjects[0]?._id,
        teacher: 'SENGHEANG',
        status: 'scheduled',
        isActive: true,
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    const subj = subjects.find((s) => s._id === values.subjectId);
    if (!subj) {
      message.error('Please select a subject');
      return;
    }

    const programId = subj.programId?._id || subj.programId;
    const levelId = subj.levelId?._id || subj.levelId;

    setSaving(true);
    try {
      if (editingSession) {
        await programService.updateSession(programId, levelId, subj._id, editingSession._id, values);
        message.success('Class date updated');
      } else {
        await programService.createSession(programId, levelId, subj._id, values);
        message.success('Class date created');
      }
      setModalOpen(false);
      fetchSessions(filterSubjectId);
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save class date');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record) => {
    const programId = record.programId?._id || record.programId;
    const levelId = record.levelId?._id || record.levelId;
    const subjectId = record.subjectId?._id || record.subjectId;
    try {
      await programService.deleteSession(programId, levelId, subjectId, record._id);
      message.success('Class date deleted');
      fetchSessions(filterSubjectId);
    } catch {
      message.error('Failed to delete class date');
    }
  };

  const columns = [
    {
      title: 'DATE & TIME',
      dataIndex: 'dateLabel',
      render: (text) => <Text strong style={{ color: '#0f172a' }}>{text}</Text>,
    },
    {
      title: 'SUBJECT',
      render: (_, r) => (
        <div>
          <div style={{ fontWeight: 600, color: '#334155' }}>{r.subjectId?.title || '—'}</div>
          {r.levelId?.name && (
            <div style={{ fontSize: 12, color: '#94a3b8' }}>{r.levelId.name}</div>
          )}
        </div>
      ),
    },
    {
      title: 'TEACHER',
      dataIndex: 'teacher',
      render: (t) => <Text style={{ color: '#475569' }}>{t || 'SENGHEANG'}</Text>,
    },
    {
      title: 'TITLE',
      dataIndex: 'title',
      render: (t) =>
        t ? (
          <Text>{t}</Text>
        ) : (
          <Text type="secondary" style={{ fontSize: 12 }}>—</Text>
        ),
    },
    {
      title: 'STATUS',
      dataIndex: 'status',
      width: 110,
      render: (status = 'scheduled') => {
        const color =
          status === 'completed' ? 'green' : status === 'cancelled' ? 'red' : 'blue';
        return <Tag color={color}>{status}</Tag>;
      },
    },
    {
      title: 'VISIBLE',
      dataIndex: 'isActive',
      width: 90,
      render: (active) => (
        <Text style={{ color: active ? '#0f172a' : '#94a3b8' }}>{active ? 'Yes' : 'No'}</Text>
      ),
    },
    {
      title: 'ACTIONS',
      width: 80,
      align: 'center',
      render: (_, record) => (
        <Dropdown
          trigger={['click']}
          menu={{
            items: [
              {
                key: 'edit',
                label: 'Edit',
                icon: <Icon icon="lucide:pencil" width={14} />,
                onClick: () => openModal(record),
              },
              {
                key: 'delete',
                label: (
                  <Popconfirm
                    title="Delete this class date?"
                    onConfirm={() => handleDelete(record)}
                  >
                    <span style={{ color: '#ef4444' }}>Delete</span>
                  </Popconfirm>
                ),
                icon: <Icon icon="lucide:trash-2" width={14} color="#ef4444" />,
              },
            ],
          }}
        >
          <Button type="text" icon={<Icon icon="lucide:more-vertical" width={16} />} />
        </Dropdown>
      ),
    },
  ];

  return (
    <Card
      style={{ borderRadius: 14 }}
      title={
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            flexWrap: 'wrap',
            gap: 12,
            padding: '6px 0',
          }}
        >
          <div>
            <Title level={4} style={{ margin: '0 0 4px 0', fontWeight: 700 }}>
              Class Schedule
            </Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Set teaching dates per subject — students see these before opening materials
            </Text>
          </div>
          <Button
            type="primary"
            icon={<Icon icon="lucide:plus" width={16} />}
            onClick={() => openModal()}
            style={{ background: '#4f46e5', borderColor: '#4f46e5', fontWeight: 600 }}
          >
            Add Class Date
          </Button>
        </div>
      }
    >
      <div style={{ marginBottom: 16 }}>
        <Select
          style={{ width: 240 }}
          value={filterSubjectId}
          onChange={handleSubjectFilterChange}
          options={[
            { value: 'all', label: 'All subjects' },
            ...subjects.map((s) => ({
              value: s._id,
              label: `${s.title}${s.levelId?.name ? ` (${s.levelId.name})` : ''}`,
            })),
          ]}
        />
      </div>

      <Table
        dataSource={sessions}
        columns={columns}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
      />

      <Modal
        title={editingSession ? 'Edit Class Date' : 'Add Class Date'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 16 }}>
          <Form.Item
            name="subjectId"
            label="Subject"
            rules={[{ required: true, message: 'Please select a subject' }]}
          >
            <Select
              placeholder="Select subject"
              disabled={!!editingSession}
              options={subjects.map((s) => ({
                value: s._id,
                label: `${s.title}${s.levelId?.name ? ` — ${s.levelId.name}` : ''}`,
              }))}
            />
          </Form.Item>

          <Form.Item
            name="dateLabel"
            label="Date & Time"
            rules={[{ required: true, message: 'Please input date & time' }]}
          >
            <Input placeholder="e.g. Sat, Jul 4, 2026 · 7:00 PM – 8:30 PM" />
          </Form.Item>

          <Form.Item name="title" label="Lesson Title (optional)">
            <Input placeholder="e.g. Lesson 1: Daily Communication" />
          </Form.Item>

          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="teacher" label="Teacher" style={{ flex: 1 }}>
              <Input placeholder="SENGHEANG" />
            </Form.Item>
            <Form.Item name="status" label="Status" style={{ width: 150 }}>
              <Select
                options={[
                  { value: 'scheduled', label: 'scheduled' },
                  { value: 'completed', label: 'completed' },
                  { value: 'cancelled', label: 'cancelled' },
                ]}
              />
            </Form.Item>
          </div>

          <Form.Item name="isActive" label="Visible to Students" valuePropName="checked">
            <Switch checkedChildren="Yes" unCheckedChildren="No" />
          </Form.Item>

          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={saving} style={{ background: '#4f46e5' }}>
                Save Class Date
              </Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </Card>
  );
}
