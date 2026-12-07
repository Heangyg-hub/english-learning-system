import { useState, useEffect } from 'react';
import {
  Card,
  Table,
  Button,
  Modal,
  Form,
  Input,
  Switch,
  Tag,
  Space,
  Popconfirm,
  message,
  Typography,
  Avatar,
} from 'antd';
import { Icon } from '@iconify/react';
import { teacherService } from '../services/teacherService';

const { Title, Text } = Typography;

export default function TeachersPage() {
  const [teachers, setTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [saving, setSaving] = useState(false);
  const [form] = Form.useForm();

  const fetchTeachers = async () => {
    setLoading(true);
    try {
      const res = await teacherService.getAll();
      setTeachers(res.data || []);
    } catch {
      message.error('Failed to load teachers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTeachers();
  }, []);

  const openModal = (record = null) => {
    setEditing(record);
    if (record) form.setFieldsValue(record);
    else {
      form.resetFields();
      form.setFieldsValue({ title: 'Instructor', isActive: true });
    }
    setModalOpen(true);
  };

  const handleSubmit = async (values) => {
    setSaving(true);
    try {
      if (editing) {
        await teacherService.update(editing._id, values);
        message.success('Teacher updated');
      } else {
        await teacherService.create(values);
        message.success('Teacher created');
      }
      setModalOpen(false);
      fetchTeachers();
    } catch (err) {
      message.error(err.response?.data?.message || 'Failed to save teacher');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    try {
      await teacherService.delete(id);
      message.success('Teacher deleted');
      fetchTeachers();
    } catch {
      message.error('Failed to delete teacher');
    }
  };

  return (
    <Card
      style={{ borderRadius: 14 }}
      title={
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <Title level={4} style={{ margin: 0, fontWeight: 700 }}>Teachers</Title>
            <Text type="secondary" style={{ fontSize: 13 }}>
              Manage instructors assigned to subjects and class schedules
            </Text>
          </div>
          <Button type="primary" icon={<Icon icon="lucide:plus" />} onClick={() => openModal()}>
            Add Teacher
          </Button>
        </div>
      }
    >
      <Table
        dataSource={teachers}
        rowKey="_id"
        loading={loading}
        pagination={{ pageSize: 10 }}
        columns={[
          {
            title: 'Teacher',
            render: (_, r) => (
              <Space>
                <Avatar src={r.avatar || undefined} style={{ backgroundColor: '#2563eb' }}>
                  {r.name?.charAt(0)?.toUpperCase()}
                </Avatar>
                <div>
                  <Text strong>{r.name}</Text>
                  <div style={{ fontSize: 12, color: '#64748b' }}>{r.title || 'Instructor'}</div>
                </div>
              </Space>
            ),
          },
          { title: 'Email', dataIndex: 'email', render: (v) => v || '—' },
          { title: 'Phone', dataIndex: 'phone', render: (v) => v || '—' },
          {
            title: 'Status',
            dataIndex: 'isActive',
            width: 100,
            render: (active) => <Tag color={active ? 'green' : 'default'}>{active ? 'Active' : 'Inactive'}</Tag>,
          },
          {
            title: 'Actions',
            width: 120,
            align: 'right',
            render: (_, r) => (
              <Space>
                <Button type="text" icon={<Icon icon="lucide:edit" />} onClick={() => openModal(r)} />
                <Popconfirm title="Delete teacher?" onConfirm={() => handleDelete(r._id)}>
                  <Button type="text" danger icon={<Icon icon="lucide:trash-2" />} />
                </Popconfirm>
              </Space>
            ),
          },
        ]}
      />

      <Modal
        title={editing ? 'Edit Teacher' : 'Add Teacher'}
        open={modalOpen}
        onCancel={() => setModalOpen(false)}
        footer={null}
        destroyOnClose
      >
        <Form form={form} layout="vertical" onFinish={handleSubmit} style={{ marginTop: 12 }}>
          <Form.Item name="name" label="Full Name" rules={[{ required: true, message: 'Name is required' }]}>
            <Input placeholder="e.g. SENGHEANG" />
          </Form.Item>
          <Form.Item name="title" label="Role / Title">
            <Input placeholder="e.g. Senior English Instructor" />
          </Form.Item>
          <div style={{ display: 'flex', gap: 12 }}>
            <Form.Item name="email" label="Email" style={{ flex: 1 }}>
              <Input placeholder="teacher@els.com" />
            </Form.Item>
            <Form.Item name="phone" label="Phone" style={{ flex: 1 }}>
              <Input placeholder="012 345 678" />
            </Form.Item>
          </div>
          <Form.Item name="bio" label="Bio">
            <Input.TextArea rows={2} />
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
