import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Select,
  Switch,
  Tag,
  Space,
  Popconfirm,
  message,
  Typography,
} from 'antd';
import { Icon } from '@iconify/react';
import { studyItemService } from '../services/studyItemService';
import { programService } from '../services/programService';

const { Title, Text } = Typography;

const TYPE_META = {
  grammar: {
    heading: 'Grammar',
    subtitle: 'Manage grammar patterns, rules, and Khmer explanations',
    addBtn: 'Add Grammar',
    titleLabel: 'Grammar Pattern / Rule',
    titlePlaceholder: 'e.g. Present Continuous (S + am/is/are + V-ing)',
  },
  sentence: {
    heading: 'Sentences',
    subtitle: 'Manage key English sentences, dialogues, and Khmer translations',
    addBtn: 'Add Sentence',
    titleLabel: 'English Sentence',
    titlePlaceholder: 'e.g. Could you please repeat that more slowly?',
  },
  measure_word: {
    heading: 'Measure Words',
    subtitle: 'Manage quantifiers, unit nouns, and measure expressions',
    addBtn: 'Add Measure Word',
    titleLabel: 'Measure Word / Expression',
    titlePlaceholder: 'e.g. a cup of / a piece of / a pair of',
  },
};

export default function StudyItemsPage({ type }) {
  const meta = TYPE_META[type] || TYPE_META.grammar;
  const [items, setItems] = useState([]);
  const [sessions, setSessions] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchData = async (q = search) => {
    setLoading(true);
    try {
      const [itemsRes, sessRes] = await Promise.all([
        studyItemService.getAll({ type, ...(q ? { search: q } : {}) }),
        programService.getAllSessions(),
      ]);
      setItems(itemsRes.data || []);
      setSessions(sessRes.data || []);
    } catch {
      message.error(`Failed to load ${meta.heading.toLowerCase()}`);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setSearch('');
    fetchData('');
  }, [type]);

  const openModal = (record = null) => {
    setEditing(record);
    if (record) {
      form.setFieldsValue({
        ...record,
        sessionId: record.sessionId?._id || record.sessionId || undefined,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({ isActive: true });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      const payload = { ...values, type };
      if (editing) {
        await studyItemService.update(editing._id, payload);
        message.success(`${meta.heading} updated`);
      } else {
        await studyItemService.create(payload);
        message.success(`${meta.heading} created`);
      }
      setModalOpen(false);
      fetchData();
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await studyItemService.delete(id);
      message.success('Deleted');
      fetchData();
    } catch {
      message.error('Failed to delete');
    }
  };

  return (
    <Card
      style={{ borderRadius: 14 }}
      title={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={4} style={{ margin: 0, fontWeight: 700 }}>{meta.heading}</Title>
            <Text type="secondary" style={{ fontSize: 13 }}>{meta.subtitle}</Text>
          </div>
          <Button type="primary" icon={<Icon icon="lucide:plus" />} onClick={() => openModal()}>
            {meta.addBtn}
          </Button>
        </div>
      }
    >
      <div style={{ marginBottom: 16, display: 'flex', gap: 10 }}>
        <Input.Search
          placeholder={`Search ${meta.heading.toLowerCase()}...`}
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          onSearch={(val) => fetchData(val)}
          style={{ maxWidth: 340 }}
          allowClear
        />
      </div>

      <Table
        dataSource={items}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        columns={[
          {
            title: meta.titleLabel,
            dataIndex: 'title',
            render: (t, r) => (
              <div>
                <Text strong>{t}</Text>
                {r.explanation && <div style={{ fontSize: 12, color: '#64748b' }}>{r.explanation}</div>}
              </div>
            ),
          },
          { title: 'Khmer Meaning', dataIndex: 'khmerMeaning', render: (v) => v || '—' },
          {
            title: 'Example',
            render: (_, r) =>
              r.example ? (
                <div>
                  <div>{r.example}</div>
                  {r.exampleKhmer && <div style={{ fontSize: 12, color: '#059669' }}>{r.exampleKhmer}</div>}
                </div>
              ) : (
                '—'
              ),
          },
          {
            title: 'Class Date',
            render: (_, r) => (r.sessionId?.dateLabel ? <Tag color="blue">{r.sessionId.dateLabel}</Tag> : '—'),
          },
          {
            title: 'Actions',
            width: 110,
            align: 'right',
            render: (_, r) => (
              <Space>
                <Button type="text" icon={<Icon icon="lucide:edit" />} onClick={() => openModal(r)} />
                <Popconfirm title="Delete this item?" onConfirm={() => handleDelete(r._id)}>
                  <Button type="text" danger icon={<Icon icon="lucide:trash-2" />} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? `Edit ${meta.heading}` : meta.addBtn}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 12 }}>
          <Form.Item name="title" label={meta.titleLabel} rules={[{ required: true }]}>
            <Input placeholder={meta.titlePlaceholder} />
          </Form.Item>
          <Form.Item name="khmerMeaning" label="Khmer Meaning / Translation">
            <Input placeholder="អត្ថន័យជាភាសាខ្មែរ..." />
          </Form.Item>
          <Form.Item name="explanation" label="Usage / Explanation">
            <Input.TextArea rows={2} placeholder="Usage notes..." />
          </Form.Item>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="example" label="Example (English)" style={{ flex: 1 }}>
              <Input placeholder="Example sentence..." />
            </Form.Item>
            <Form.Item name="exampleKhmer" label="Example (Khmer)" style={{ flex: 1 }}>
              <Input placeholder="ឧទាហរណ៍..." />
            </Form.Item>
          </div>
          <Form.Item name="sessionId" label="Assign to Class Date (optional)">
            <Select
              allowClear
              placeholder="Link to a Class Date"
              options={sessions.map((s) => ({
                value: s._id,
                label: `${s.subjectId?.title || 'Subject'} — ${s.dateLabel}`,
              }))}
            />
          </Form.Item>
          <Form.Item name="isActive" label="Active" valuePropName="checked">
            <Switch />
          </Form.Item>
          <div style={{ textAlign: 'right' }}>
            <Space>
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={saving}>Save</Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </Card>
  );
}
