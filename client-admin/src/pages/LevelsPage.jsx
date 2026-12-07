import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  InputNumber,
  Select,
  Switch,
  Tag,
  Space,
  Popconfirm,
  message,
  Typography,
} from 'antd';
import { Icon } from '@iconify/react';
import { programService } from '../services/programService';

const { Title, Text } = Typography;

export default function LevelsPage() {
  const [programs, setPrograms] = useState([]);
  const [filterProgramId, setFilterProgramId] = useState('all');
  const [levels, setLevels] = useState([]);
  const [loading, setLoading] = useState(false);

  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchPrograms = async () => {
    try {
      const res = await programService.getAll();
      setPrograms(res.data || []);
    } catch {
      message.error('Failed to load programs');
    }
  };

  const fetchLevels = async (programId = filterProgramId) => {
    setLoading(true);
    try {
      const params = programId && programId !== 'all' ? { programId } : {};
      const res = await programService.getAllLevels(params);
      setLevels(res.data || []);
    } catch {
      message.error('Failed to load levels');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPrograms();
    fetchLevels('all');
  }, []);

  const openModal = (record = null) => {
    setEditing(record);
    if (record) {
      form.setFieldsValue({
        programId: record.programId?._id || record.programId,
        code: record.code,
        name: record.name,
        description: record.description,
        order: record.order,
        isActive: record.isActive,
      });
    } else {
      form.resetFields();
      form.setFieldsValue({
        programId: filterProgramId !== 'all' ? filterProgramId : programs[0]?._id,
        order: levels.length + 1,
        isActive: true,
      });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      if (editing) {
        await programService.updateLevel(values.programId, editing._id, values);
        message.success('Level updated');
      } else {
        await programService.createLevel(values.programId, values);
        message.success('Level created');
      }
      setModalOpen(false);
      fetchLevels(filterProgramId);
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save level');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (record) => {
    const programId = record.programId?._id || record.programId;
    try {
      await programService.deleteLevel(programId, record._id);
      message.success('Level deleted');
      fetchLevels(filterProgramId);
    } catch {
      message.error('Failed to delete level');
    }
  };

  return (
    <Card
      style={{ borderRadius: 14 }}
      title={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={4} style={{ margin: 0, fontWeight: 700 }}>Levels &amp; Courses</Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Manage curriculum levels and course branches across programs
            </Text>
          </div>
          <Space>
            <Select
              style={{ width: 220 }}
              value={filterProgramId}
              onChange={(val) => {
                setFilterProgramId(val);
                fetchLevels(val);
              }}
              options={[
                { value: 'all', label: 'All programs' },
                ...programs.map((p) => ({ value: p._id, label: p.name })),
              ]}
            />
            <Button type="primary" icon={<Icon icon="lucide:plus" />} onClick={() => openModal()}>
              Add Level
            </Button>
          </Space>
        </div>
      }
    >
      <Table
        dataSource={levels}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        columns={[
          { title: 'Order', dataIndex: 'order', width: 70 },
          { title: 'Code / Course', dataIndex: 'code', width: 130, render: (c) => <Tag color="blue">{c}</Tag> },
          {
            title: 'Level / Branch Name',
            dataIndex: 'name',
            render: (t, r) => (
              <div>
                <Text strong>{t}</Text>
                {r.description && <div style={{ fontSize: 12, color: '#64748b' }}>{r.description}</div>}
              </div>
            ),
          },
          { title: 'Program', render: (_, r) => r.programId?.name || '—' },
          {
            title: 'Status',
            dataIndex: 'isActive',
            width: 90,
            render: (a) => <Tag color={a ? 'green' : 'default'}>{a ? 'Active' : 'Draft'}</Tag>,
          },
          {
            title: 'Actions',
            width: 110,
            align: 'right',
            render: (_, r) => (
              <Space>
                <Button type="text" icon={<Icon icon="lucide:edit" />} onClick={() => openModal(r)} />
                <Popconfirm title="Delete level?" onConfirm={() => handleDelete(r)}>
                  <Button type="text" danger icon={<Icon icon="lucide:trash-2" />} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Edit Level' : 'Add Level'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 12 }}>
          <Form.Item name="programId" label="Program" rules={[{ required: true }]}>
            <Select
              disabled={!!editing}
              options={programs.map((p) => ({ value: p._id, label: p.name }))}
            />
          </Form.Item>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="code" label="Code / Course" rules={[{ required: true }]} style={{ width: 150 }}>
              <Input placeholder="e.g. Self Study" />
            </Form.Item>
            <Form.Item name="name" label="Level Name" rules={[{ required: true }]} style={{ flex: 1 }}>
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
              <Button onClick={() => setModalOpen(false)}>Cancel</Button>
              <Button type="primary" htmlType="submit" loading={saving}>Save</Button>
            </Space>
          </div>
        </Form>
      </Modal>
    </Card>
  );
}
